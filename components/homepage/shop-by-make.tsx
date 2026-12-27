import Link from 'next/link';

/** Each query matches the make tag on the products. Makes without parts lead to a request page. */
export const MAKES = [
  { name: 'Mercedes-AMG', query: 'Mercedes' },
  { name: 'BMW', query: 'BMW' },
  { name: 'Audi', query: 'Audi' },
  { name: 'Porsche', query: 'Porsche' },
  { name: 'McLaren', query: 'McLaren' },
  { name: 'Lamborghini', query: 'Lamborghini' },
  { name: 'Ferrari', query: 'Ferrari' },
  { name: 'Rolls-Royce', query: 'Rolls-Royce' },
  { name: 'Bentley', query: 'Bentley' },
  { name: 'Aston Martin', query: 'Aston Martin' },
  { name: 'Maserati', query: 'Maserati' },
  { name: 'Range Rover', query: 'Range Rover' },
  { name: 'Jaguar', query: 'Jaguar' },
  { name: 'Lexus', query: 'Lexus' },
  { name: 'Infiniti', query: 'Infiniti' },
  { name: 'Volkswagen', query: 'VW' },
];

export function ShopByMake() {
  return (
    <section
      className="px-5 py-12 sm:px-7 lg:px-9 lg:py-16"
      style={{ background: 'var(--color-gw-ink)', color: 'var(--color-gw-bone)' }}
    >
      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(32px, 4vw, 56px)', lineHeight: 1, letterSpacing: '-0.02em', fontWeight: 400 }}>
        What do you <em style={{ color: 'var(--color-gw-accent)' }}>drive?</em>
      </h2>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {MAKES.map(({ name, query }) => (
          <li key={name}>
            <Link
              href={`/search?q=${encodeURIComponent(query)}`}
              className="flex h-20 items-center justify-center rounded-[10px] border text-center transition-colors hover:bg-gw-bone hover:text-gw-ink"
              style={{ borderColor: 'rgba(239,234,226,0.22)', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.04em', textTransform: 'uppercase' }}
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
