import { baseUrl } from "lib/utils";
import { getStripe } from "lib/stripe";
import { buildLineItems, buildShippingOptions, findTaxRateId } from "./checkout";
import { findActiveAffiliate, findOrCreateCoupon, InvalidAffiliateCodeError } from "./affiliates";
import { INTERNATIONAL_COUNTRIES } from "./countries";
import { getClient } from "./payload";
import { INTERNATIONAL } from "./provinces";

export async function createCheckoutSession(cartId: string, province: string, affiliateCode?: string) {
  const payload = await getClient();
  const stripe = getStripe();
  const international = province === INTERNATIONAL.code;
  const taxRateId = international ? undefined : await findTaxRateId(stripe, province);
  const cart = await payload.findByID({ collection: "carts", id: cartId, depth: 1 });
  const lineItems = buildLineItems(cart.lines ?? [], taxRateId);
  if (!lineItems.length) throw new Error("Cart is empty");

  const shipping = await payload.findGlobal({ slug: "shipping-settings" });
  const shippingOptions = buildShippingOptions(shipping.options);

  const affiliate = affiliateCode ? await findActiveAffiliate(affiliateCode) : undefined;
  if (affiliateCode && !affiliate) throw new InvalidAffiliateCodeError(affiliateCode);
  const coupon = affiliate?.discountPercent
    ? await findOrCreateCoupon(stripe, affiliate.discountPercent)
    : undefined;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    shipping_address_collection: { allowed_countries: international ? INTERNATIONAL_COUNTRIES : ["CA"] },
    phone_number_collection: { enabled: true },
    custom_fields: [
      {
        key: "vin",
        type: "text",
        label: { type: "custom", custom: "VIN (17 characters), to confirm fitment" },
        text: { minimum_length: 17, maximum_length: 17 },
        optional: true,
      },
    ],
    ...(shippingOptions.length ? { shipping_options: shippingOptions } : {}),
    ...(coupon ? { discounts: [{ coupon }] } : {}),
    metadata: {
      cartId,
      province,
      ...(affiliate
        ? {
            affiliateId: affiliate.id,
            affiliateCode: affiliate.code,
            commissionPercent: String(affiliate.commissionPercent),
          }
        : {}),
    },
    success_url: `${baseUrl}/order/{CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/search`,
  });

  if (!session.url) throw new Error("Stripe returned no checkout URL");
  return session.url;
}
