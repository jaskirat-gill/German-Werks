/** Number of live products per collection handle. */
export type ProductCounts = { total: number; byCollection: Record<string, number> };

export const countLabel = (count: number) => `${count} ${count === 1 ? 'product' : 'products'}`;

export const CATEGORIES = [
  {
    name: 'Body',
    italic: '& Aero',
    sub: 'Splitters · Diffusers · Wings',
    handle: 'body-aero',
    image: '/categories/body-aero.jpg',
  },
  {
    name: 'Carbon',
    italic: 'Fibre',
    sub: 'Lips · Spoilers · Trim',
    handle: 'carbon-fibre',
    image: '/categories/carbon-fibre.jpg',
  },
  {
    name: 'Exhaust',
    italic: '& Performance',
    sub: 'Downpipes · Catbacks',
    handle: 'performance',
    image: '/categories/performance.jpg',
  },
];
