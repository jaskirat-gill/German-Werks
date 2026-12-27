import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Cart, Product } from "cms/payload-types";
import { buildLineItems } from "lib/commerce/checkout";
import { InvalidAffiliateCodeError } from "lib/commerce/affiliates";
import { createCheckoutSession } from "lib/commerce/create-session";
import { getClient } from "lib/commerce/payload";
import { createProduct, resetDatabase } from "./helpers";

const create = vi.fn();
const couponCreate = vi.fn();
const taxRates = {
  list: () =>
    (async function* () {
      yield { id: "txr_ab", metadata: { germanwerks_province: "AB" } };
      yield { id: "txr_bc", metadata: { germanwerks_province: "BC" } };
    })(),
};
vi.mock("lib/stripe", () => ({
  getStripe: () => ({ checkout: { sessions: { create } }, coupons: { create: couponCreate }, taxRates }),
}));

type Line = NonNullable<Cart["lines"]>[number];

const product = {
  id: "p1",
  title: "Splitter",
  variants: [
    { id: "v1", title: "Gloss", priceCents: 12000, stock: 3, sku: "S-1" },
    { id: "v2", title: "Default Title", priceCents: 500, stock: 0 },
  ],
} as unknown as Product;

describe("buildLineItems", () => {
  it("prices every line from the product, ignoring any client-supplied price", () => {
    const forged = { id: "l1", product, variantId: "v1", quantity: 2, unitPriceCents: 1, priceCents: 1 } as unknown as Line;
    const [item] = buildLineItems([forged], "txr_bc");
    expect(item?.price_data?.unit_amount).toBe(12000);
    expect(item?.quantity).toBe(2);
  });

  it("clamps quantity to stock and drops out-of-stock or unknown variants", () => {
    const lines = [
      { product, variantId: "v1", quantity: 10 },
      { product, variantId: "v2", quantity: 1 },
      { product, variantId: "missing", quantity: 1 },
    ] as unknown as Line[];
    const items = buildLineItems(lines, "txr_bc");
    expect(items).toHaveLength(1);
    expect(items[0]?.quantity).toBe(3);
  });

  it("attaches the chosen province's tax rate to every line", () => {
    const [item] = buildLineItems([{ product, variantId: "v1", quantity: 1 } as unknown as Line], "txr_bc");
    expect(item?.tax_rates).toEqual(["txr_bc"]);
  });
});

describe("createCheckoutSession", () => {
  beforeAll(async () => {
    await resetDatabase();
  });

  it("recomputes prices from Payload on every call", async () => {
    create.mockResolvedValue({ url: "https://checkout.stripe.test/s" });
    const payload = await getClient();
    const created = await createProduct(5, 12000);
    const variantId = created.variants![0]!.id!;
    const cart = await payload.create({
      collection: "carts",
      data: { lines: [{ product: created.id, variantId, quantity: 2 }] },
    });

    await createCheckoutSession(cart.id, "BC");
    expect(create.mock.calls[0]![0].line_items[0].price_data.unit_amount).toBe(12000);

    await payload.update({
      collection: "products",
      id: created.id,
      data: { variants: [{ ...created.variants![0]!, priceCents: 15000 }] },
    });
    await createCheckoutSession(cart.id, "BC");
    expect(create.mock.calls[1]![0].line_items[0].price_data.unit_amount).toBe(15000);
    expect(create.mock.calls[1]![0].metadata).toEqual({ cartId: cart.id, province: "BC" });
    expect(create.mock.calls[1]![0].line_items[0].tax_rates).toEqual(["txr_bc"]);
  });

  it("takes foreign addresses without tax, and only Canadian ones when a province is chosen", async () => {
    const payload = await getClient();
    const created = await createProduct(5, 12000);
    const cart = await payload.create({
      collection: "carts",
      data: { lines: [{ product: created.id, variantId: created.variants![0]!.id!, quantity: 1 }] },
    });
    create.mockClear();
    await createCheckoutSession(cart.id, "INTL");
    await createCheckoutSession(cart.id, "BC");
    const [abroad, home] = create.mock.calls.map(([args]) => args);
    expect(abroad.line_items[0].tax_rates).toBeUndefined();
    expect(abroad.shipping_address_collection.allowed_countries).toContain("US");
    expect(abroad.shipping_address_collection.allowed_countries).not.toContain("CA");
    expect(home.shipping_address_collection.allowed_countries).toEqual(["CA"]);
    expect(home.phone_number_collection).toEqual({ enabled: true });
    expect(home.custom_fields[0]).toMatchObject({ key: "vin", optional: true });
  });

  it("refuses to create a session when the province has no tax rate", async () => {
    create.mockClear();
    await expect(createCheckoutSession("any-cart", "ON")).rejects.toThrow(/No active Stripe tax rate for ON/);
    expect(create).not.toHaveBeenCalled();
  });
});

describe("affiliate codes", () => {
  const coupons = vi.fn();
  let cartId: string;
  let affiliateId: string;

  beforeAll(async () => {
    const payload = await resetDatabase();
    const created = await createProduct(5, 100000);
    const cart = await payload.create({
      collection: "carts",
      data: { lines: [{ product: created.id, variantId: created.variants![0]!.id!, quantity: 1 }] },
    });
    cartId = cart.id;
    const affiliate = await payload.create({
      collection: "affiliates",
      data: { name: "Sam", code: " sam10 ", discountPercent: 10, commissionPercent: 5, active: true },
    });
    affiliateId = affiliate.id;
    expect(affiliate.code).toBe("SAM10");
    await payload.create({
      collection: "affiliates",
      data: { name: "Old", code: "OLD", discountPercent: 10, commissionPercent: 5, active: false },
    });
    couponCreate.mockImplementation(coupons);
  });

  it("applies the discount and records the affiliate, whatever case the code is typed in", async () => {
    create.mockClear();
    await createCheckoutSession(cartId, "BC", "sam10");
    const args = create.mock.calls[0]![0];
    expect(args.discounts).toEqual([{ coupon: "gw-affiliate-10" }]);
    expect(args.metadata).toMatchObject({ affiliateId, affiliateCode: "SAM10", commissionPercent: "5" });
  });

  it("reuses the coupon when it already exists in Stripe", async () => {
    coupons.mockRejectedValueOnce(Object.assign(new Error("exists"), { code: "resource_already_exists" }));
    await expect(createCheckoutSession(cartId, "BC", "SAM10")).resolves.toBeTruthy();
  });

  it("rejects unknown and switched-off codes", async () => {
    create.mockClear();
    await expect(createCheckoutSession(cartId, "BC", "NOPE")).rejects.toThrow(InvalidAffiliateCodeError);
    await expect(createCheckoutSession(cartId, "BC", "OLD")).rejects.toThrow(InvalidAffiliateCodeError);
    expect(create).not.toHaveBeenCalled();
  });
});
