import { getCollections } from 'lib/commerce';
import type { Product } from 'lib/commerce/types';
import { ProductTile } from './product-tile';
import { FilterBar } from './filter-bar';
import Link from 'next/link';
import { countLabel } from 'components/homepage/category-list';
import { MAKES } from 'components/homepage/shop-by-make';

export async function Catalog({
  products,
  activeCollectionHandle,
  activeCollectionTitle,
  searchValue,
}: {
  products: Product[];
  activeCollectionHandle: string | null;
  activeCollectionTitle: string | null;
  searchValue?: string;
}) {
  const make = MAKES.find((m) => m.query.toLowerCase() === searchValue?.toLowerCase())?.name;
  const collections = (await getCollections()).filter(
    (c) => c.handle !== '' && !c.handle.startsWith('hidden-'),
  );

  const subtitle = activeCollectionTitle
    ? `${activeCollectionTitle} · ${countLabel(products.length)}`
    : countLabel(products.length);

  return (
    <section
      className="grain grain-soft relative min-h-screen px-5 pb-24 pt-[120px] sm:px-7 lg:px-9"
      style={{
        background: 'var(--color-gw-ink)',
        color: 'var(--color-gw-bone)',
      }}
    >
      <div className="mb-8 flex items-end justify-between gap-6">
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            opacity: 0.6,
          }}
        >
                    <strong className="mt-1.5 block text-[13px] font-medium" style={{ opacity: 1 }}>
            The Catalog
          </strong>
        </div>
        <div className="text-right">
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(36px, 5vw, 72px)',
              lineHeight: 0.95,
              letterSpacing: '-0.02em',
              fontWeight: 400,
            }}
          >
            {activeCollectionTitle ? (
              <em style={{ fontStyle: 'italic', color: 'var(--color-gw-accent)' }}>
                {activeCollectionTitle}
              </em>
            ) : (
              <>
                The <em style={{ fontStyle: 'italic', color: 'var(--color-gw-accent)' }}>Catalog.</em>
              </>
            )}
          </h1>
          <div
            className="mt-2"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10.5px',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              opacity: 0.55,
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>

      <FilterBar collections={collections} activeCollectionHandle={activeCollectionHandle} />

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-32 text-center">
          <p
            style={{
              fontFamily: 'var(--font-serif)',
              fontStyle: 'italic',
              fontSize: 'clamp(40px, 6vw, 64px)',
              lineHeight: 1.05,
              fontWeight: 400,
            }}
          >
            {make ? `No ${make} parts listed yet.` : 'No products found.'}
          </p>
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10.5px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              opacity: 0.55,
            }}
          >
            {make ? 'Send us your model, year and VIN' : 'Try a different category'}
          </p>
          {make ? (
            <a
              href={`mailto:germanwerks604@gmail.com?subject=${encodeURIComponent(`${make} parts request`)}&body=${encodeURIComponent('Model and year:\nVIN:\nWhat I am looking for:\n')}`}
              className="mt-2 inline-block rounded-full bg-gw-bone px-6 py-3 text-gw-ink"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', letterSpacing: '0.18em', textTransform: 'uppercase' }}
            >
              Ask about {make} parts
            </a>
          ) : null}
          <Link
            href="/search"
            className="mt-2 inline-block rounded-full border px-6 py-3 transition-colors hover:bg-gw-bone hover:text-gw-ink"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10.5px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              borderColor: 'rgba(239, 234, 226, 0.4)',
            }}
          >
            See all products →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-5 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductTile key={p.handle} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
