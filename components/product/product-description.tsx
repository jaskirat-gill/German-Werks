import { AddToCart } from 'components/cart/add-to-cart';
import { SelectedPrice } from 'components/product/selected-price';
import { ByRegion, ChargedInCad } from 'components/region/region-provider';
import Prose from 'components/prose';
import Link from 'next/link';
import type { Product } from 'lib/commerce/types';
import { VariantSelector } from './variant-selector';

export function ProductDescription({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-6" style={{ color: 'var(--color-gw-bone)' }}>
      
      <h1
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 'clamp(34px, 4vw, 56px)',
          lineHeight: 0.96,
          letterSpacing: '-0.02em',
          fontWeight: 400,
        }}
      >
        {product.title}
      </h1>

      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '14px',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
        }}
      >
        <SelectedPrice product={product} />
        <ChargedInCad />
      </div>

      <ByRegion
        canada={
          <p className="-mt-2 text-sm" style={{ opacity: 0.85 }}>
            Or pay over time with <strong>Affirm</strong> or <strong>Klarna</strong>. Choose it at checkout, subject to approval.
          </p>
        }
      />

      <div className="mt-2">
        <VariantSelector options={product.options} variants={product.variants} />
      </div>

      <AddToCart product={product} />

      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, lineHeight: 1.7, opacity: 0.75 }}>
        Free worldwide shipping. Made to order, usually delivered in 2 to 4 weeks. Warranty against manufacturer defects. All sales final.{' '}
        <Link href="/shipping-returns" className="underline">
          Shipping, returns &amp; warranty
        </Link>
      </p>

      {product.descriptionHtml ? (
        <Prose
          className="mt-6 text-sm leading-relaxed"
          html={product.descriptionHtml}
        />
      ) : null}
    </div>
  );
}
