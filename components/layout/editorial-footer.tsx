'use client';

import { ByRegion } from 'components/region/region-provider';
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export function EditorialFooter() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.3'],
  });

  const brandY = useTransform(scrollYProgress, [0, 1], [200, 0]);
  const brandScale = useTransform(scrollYProgress, [0, 1], [1.3, 1]);
  const brandOpacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);
  const gridY = useTransform(scrollYProgress, [0.2, 1], [100, 0]);
  const gridOpacity = useTransform(scrollYProgress, [0.2, 0.7], [0, 1]);

  return (
    <footer
      ref={ref}
      className="grain grain-soft relative overflow-hidden px-5 pb-7 pt-16 sm:px-7 sm:pt-20 lg:px-9 lg:pb-9"
      style={{ background: 'var(--color-gw-ink)', color: 'var(--color-gw-bone)' }}
    >
      {/* Huge brand name */}
      <motion.div
        className="mb-10 sm:mb-[60px]"
        style={{
          y: brandY,
          scale: brandScale,
          opacity: brandOpacity,
          transformOrigin: 'left center',
        }}
      >
        <svg
          viewBox="0 0 1600 200"
          preserveAspectRatio="xMinYMid meet"
          className="block w-full"
          aria-label="German Werks."
        >
          <text
            x="0"
            y="160"
            fontFamily="var(--font-serif)"
            fontSize="200"
            letterSpacing="-7"
            fill="currentColor"
            fontWeight={400}
          >
            German{' '}
            <tspan fontStyle="italic" fill="var(--color-gw-accent)">
              Werks.
            </tspan>
          </text>
        </svg>
      </motion.div>

      {/* Grid */}
      <motion.div
        className="grid grid-cols-1 gap-8 border-t py-10 sm:grid-cols-3 sm:gap-10"
        style={{ borderColor: 'rgba(255,255,255,0.12)', y: gridY, opacity: gridOpacity }}
      >
        <div>
          <h4 style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500, opacity: 0.55, marginBottom: 16 }}>Shop</h4>
          <ul className="flex flex-col gap-2.5" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.04em' }}>
            <li><Link href="/search" className="transition-opacity hover:opacity-60">All products</Link></li>
            <li><Link href="/search/performance" className="transition-opacity hover:opacity-60">Exhaust &amp; Performance</Link></li>
            <li><Link href="/about" className="transition-opacity hover:opacity-60">About</Link></li>
            <li><Link href="/shipping-returns" className="transition-opacity hover:opacity-60">Shipping, Returns &amp; Warranty</Link></li>
            <li><Link href="/privacy" className="transition-opacity hover:opacity-60">Privacy</Link></li>
          </ul>
        </div>
        <div>
          <h4 style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500, opacity: 0.55, marginBottom: 16 }}>Contact</h4>
          <ul className="flex flex-col gap-2.5" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.04em' }}>
            <li><a href="tel:+17786802650" className="transition-opacity hover:opacity-60">+1 778 680 2650</a></li>
            <li><a href="mailto:germanwerks604@gmail.com" className="transition-opacity hover:opacity-60">germanwerks604@gmail.com</a></li>
          </ul>
        </div>
        <div>
          <h4 style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500, opacity: 0.55, marginBottom: 16 }}>Sister Company</h4>
          <a href="https://ueforged.com" target="_blank" rel="noopener noreferrer" className="block transition-opacity hover:opacity-60" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, lineHeight: 1.7, letterSpacing: '0.04em' }}>
            UEForged ↗
            <span className="block" style={{ opacity: 0.6 }}>Looking for wheels? Visit UEForged for custom forged wheels.</span>
          </a>
        </div>
      </motion.div>

      {/* Bottom bar */}
      <div
        className="flex flex-col items-center justify-between gap-2 border-t pt-9 md:flex-row"
        style={{
          borderColor: 'rgba(255,255,255,0.12)',
          fontFamily: 'var(--font-mono)',
          fontSize: '10.5px',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          opacity: 0.55,
        }}
      >
        <span>© 2026 German Werks</span>
        <ByRegion canada={<span>🍁 Canadian company · Surrey, BC</span>} />
        <a href="https://jaskiratgill.ca" target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-100">Designed by Jaskirat Gill</a>
      </div>
    </footer>
  );
}
