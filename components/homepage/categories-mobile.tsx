"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { CATEGORIES, countLabel, type ProductCounts } from "./category-list";

/** Phone version of the desktop card: tilts upright and settles as it is scrolled into view. */
function Card({
  c,
  count,
  index,
}: {
  c: (typeof CATEGORIES)[number];
  count: number;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const enter = useScroll({
    target: ref,
    offset: ["start end", "start 0.35"],
  }).scrollYProgress;
  const pass = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  }).scrollYProgress;
  const side = index % 2 ? -1 : 1;

  const rotateX = useTransform(enter, [0, 1], still ? [0, 0] : [16, 0]);
  const rotateY = useTransform(enter, [0, 1], still ? [0, 0] : [14 * side, 0]);
  const scale = useTransform(enter, [0, 1], still ? [1, 1] : [0.84, 1]);
  const opacity = useTransform(enter, [0, 0.35], still ? [1, 1] : [0, 1]);
  const imageY = useTransform(
    pass,
    [0, 1],
    still ? ["0%", "0%"] : ["-6%", "6%"],
  );

  return (
    <div ref={ref}>
      <motion.div
        style={{
          rotateX,
          rotateY,
          scale,
          opacity,
          transformPerspective: 1000,
          willChange: "transform",
        }}
      >
        <Link
          href={`/search/${c.handle}`}
          className="relative block overflow-hidden rounded-[14px]"
          style={{
            aspectRatio: "4/5",
            background: "var(--color-gw-ink)",
            isolation: "isolate",
          }}
        >
          <motion.div
            className="absolute"
            style={{
              inset: "-8%",
              y: imageY,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundImage: `url(${c.image})`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.4) 100%)",
            }}
          />
          <div
            className="absolute inset-0 z-[2] flex flex-col justify-between p-5"
            style={{ color: "var(--color-gw-bone)" }}
          >
            <div className="flex items-start justify-between">
              <span />
              <span
                className="rounded-full border px-2.5 py-1"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 9,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  borderColor: "rgba(255,255,255,0.45)",
                }}
              >
                {count ? "Made to order" : "Coming soon"}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 44,
                  lineHeight: 0.92,
                  letterSpacing: "-0.02em",
                  fontWeight: 400,
                }}
              >
                {c.name}
                <br />
                <em style={{ fontStyle: "italic" }}>{c.italic}</em>
              </h3>
              <div
                className="mt-1 flex justify-between"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "10px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  opacity: 0.7,
                }}
              >
                <span>{c.sub}</span>
                <span>{count ? countLabel(count) : null}</span>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    </div>
  );
}

function Heading() {
  const ref = useRef<HTMLHeadingElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.55"],
  });
  const x = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [-60, 0]);
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.8],
    still ? [1, 1] : [0, 1],
  );
  return (
    <motion.h2
      ref={ref}
      className="mt-4"
      style={{
        x,
        opacity,
        fontFamily: "var(--font-serif)",
        fontSize: "clamp(40px, 11vw, 64px)",
        lineHeight: 0.95,
        letterSpacing: "-0.03em",
        fontWeight: 400,
      }}
    >
      Parts for the car{" "}
      <em style={{ fontStyle: "italic", color: "var(--color-gw-accent)" }}>
        you always wanted.
      </em>
    </motion.h2>
  );
}

export function CategoriesMobile({ counts }: { counts: ProductCounts }) {
  return (
    <section
      className="grain grain-soft relative flex flex-col gap-6 overflow-hidden px-5 pb-16 pt-[100px]"
      style={{
        background: "var(--color-gw-paper)",
        color: "var(--color-gw-ink)",
      }}
    >
      {/* Section head */}
      <div className="mb-2">
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            opacity: 0.6,
          }}
        >
          <strong
            className="mt-1.5 block text-[13px] font-medium"
            style={{ opacity: 1 }}
          >
            The Catalogue
          </strong>
        </div>
        <Heading />
      </div>

      {/* Stacked cards */}
      {CATEGORIES.map((c, i) => (
        <Card
          key={c.name}
          c={c}
          count={counts.byCollection[c.handle] ?? 0}
          index={i}
        />
      ))}
    </section>
  );
}
