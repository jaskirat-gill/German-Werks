import type { Money, Product, ProductVariant } from "./types";

type Params = { get(name: string): string | null };

export type DisplayPrice = {
  price: Money;
  compareAtPrice?: Money;
  /** True when variants differ in price and none is selected yet. */
  from: boolean;
};

export function findSelectedVariant(variants: ProductVariant[], params?: Params): ProductVariant | undefined {
  if (variants.length === 1) return variants[0];
  if (!params) return undefined;
  return variants.find((variant) =>
    variant.selectedOptions.every((option) => option.value === params.get(option.name.toLowerCase())),
  );
}

/** The selected variant's price, or the lowest price when nothing is selected. */
export function getDisplayPrice(product: Pick<Product, "variants" | "priceRange">, params?: Params): DisplayPrice {
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  const selected = findSelectedVariant(product.variants, params);
  if (selected) return { price: selected.price, compareAtPrice: selected.compareAtPrice, from: false };

  const cheapest = product.variants.find((variant) => variant.price.amount === minVariantPrice.amount);
  return {
    price: minVariantPrice,
    compareAtPrice: cheapest?.compareAtPrice,
    from: minVariantPrice.amount !== maxVariantPrice.amount,
  };
}
