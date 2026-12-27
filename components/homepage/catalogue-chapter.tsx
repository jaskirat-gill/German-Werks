'use client';

import { HorizontalChapter } from './horizontal-chapter';
import { Categories } from './categories';
import { ChapterIntroMobile } from './chapter-intro-mobile';
import { CategoriesMobile } from './categories-mobile';
import { countLabel, type ProductCounts } from './category-list';

export function CatalogueChapter({ counts }: { counts: ProductCounts }) {
  return (
    <>
      {/* Desktop ≥ md: horizontal cinematic chapter */}
      <div className="hidden md:block">
        <HorizontalChapter
          index="Shop"
          title="The Catalogue."
          subtitle={`${countLabel(counts.total)}`}
        >
          {(progress) => <Categories progress={progress} counts={counts} />}
        </HorizontalChapter>
      </div>

      {/* Mobile < md: stacked vertical chapter */}
      <div className="md:hidden">
        <ChapterIntroMobile
          index="Shop"
          title="The Catalogue."
          subtitle={`${countLabel(counts.total)}`}
        />
        <CategoriesMobile counts={counts} />
      </div>
    </>
  );
}
