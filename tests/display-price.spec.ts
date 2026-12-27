import type { Product as PayloadProduct } from "cms/payload-types";
import { getDisplayPrice } from "lib/commerce/display-price";
import { reshapeProduct } from "lib/commerce/reshape";
import { expect, it } from "vitest";

const product = (variants: { value: string; priceCents: number; compareAtPriceCents?: number }[]) =>
  reshapeProduct({
    id: "p",
    title: "Downpipes",
    minPriceCents: Math.min(...variants.map((v) => v.priceCents)),
    maxPriceCents: Math.max(...variants.map((v) => v.priceCents)),
    variants: variants.map(({ value, ...rest }) => ({
      ...rest, id: value, title: value, stock: 1, selectedOptions: [{ name: "Cat", value }],
    })),
  } as unknown as PayloadProduct)!;

const s58 = product([{ value: "Catless", priceCents: 68200 }, { value: "400", priceCents: 155200 }]);

it("shows the lowest price as 'from' until an option is chosen", () => {
  expect(getDisplayPrice(s58, new URLSearchParams())).toMatchObject({ price: { amount: "682.00" }, from: true });
  expect(getDisplayPrice(s58)).toMatchObject({ price: { amount: "682.00" }, from: true });
});

it("shows the chosen option's price", () => {
  expect(getDisplayPrice(s58, new URLSearchParams({ cat: "400" }))).toMatchObject({ price: { amount: "1552.00" }, from: false });
  expect(getDisplayPrice(s58, new URLSearchParams({ cat: "Catless" }))).toMatchObject({ price: { amount: "682.00" }, from: false });
});

it("ignores an unknown option value", () => {
  expect(getDisplayPrice(s58, new URLSearchParams({ cat: "nope" }))).toMatchObject({ price: { amount: "682.00" }, from: true });
});

it("shows the regular price only when it is higher than the price", () => {
  const sale = getDisplayPrice(product([{ value: "One", priceCents: 92100, compareAtPriceCents: 124900 }]));
  expect(sale).toMatchObject({ price: { amount: "921.00" }, compareAtPrice: { amount: "1249.00" }, from: false });
  expect(getDisplayPrice(product([{ value: "One", priceCents: 92100, compareAtPriceCents: 92100 }])).compareAtPrice).toBeUndefined();
  expect(getDisplayPrice(product([{ value: "One", priceCents: 92100 }])).compareAtPrice).toBeUndefined();
});
