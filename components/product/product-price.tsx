import { LocalPrice } from 'components/region/region-provider';
import type { DisplayPrice } from 'lib/commerce/display-price';

export function ProductPrice({ price, compareAtPrice, from }: DisplayPrice) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      {from ? <span>From</span> : null}
      {compareAtPrice ? (
        <>
          <span className="sr-only">Regular price</span>
          <LocalPrice amount={compareAtPrice.amount} className="line-through opacity-60" />
          <span className="sr-only">Sale price</span>
        </>
      ) : null}
      <LocalPrice amount={price.amount} />
    </div>
  );
}
