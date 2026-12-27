'use client';

import { getDisplayPrice } from 'lib/commerce/display-price';
import type { Product } from 'lib/commerce/types';
import { useSearchParams } from 'next/navigation';
import { ProductPrice } from './product-price';

/** Product page price; follows the option chosen in the variant selector. */
export function SelectedPrice({ product }: { product: Product }) {
  return <ProductPrice {...getDisplayPrice(product, useSearchParams())} />;
}
