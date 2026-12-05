"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { BookOpen, FolderTree, GraduationCap, MessageSquareText, type LucideIcon } from "lucide-react";
import type { PublicStats } from "@/types/stats";

const ITEMS: { key: keyof PublicStats; label: string; icon: LucideIcon }[] = [
  { key: "resources", label: "Checked resources", icon: BookOpen },
  { key: "categories", label: "Categories", icon: FolderTree },
  { key: "students", label: "Students", icon: GraduationCap },
  { key: "reviews", label: "Reviews", icon: MessageSquareText },
];

const DURATION_MS = 1200;
const numberFormat = new Intl.NumberFormat("en-US");

/** Four big numbers under the hero. They count up once when first scrolled into view. */
export function StatsSection({ stats }: { stats: PublicStats }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(0); // 0 → 1 over the animation

  useEffect(() => {
    const el = ref.current;
    // Reduced motion: no animation at all, the final numbers are shown (see `shown` below).
    if (!el || reduceMotion) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect(); // count up only once
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION_MS);
          setProgress(1 - Math.pow(1 - t, 3)); // ease-out
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduceMotion]);

  const shown = reduceMotion ? 1 : progress;

  return (
    <section ref={ref} aria-labelledby="stats-heading" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
      <h2 id="stats-heading" className="visually-hidden">
        CS StudyStack in numbers
      </h2>
      <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-6 lg:grid-cols-4 lg:divide-x lg:divide-line">
        {ITEMS.map(({ key, label, icon: Icon }) => (
          <div key={key} className="flex flex-col items-center gap-1 px-2 py-2 text-center">
            <Icon className="size-5 text-primary" aria-hidden="true" />
            <dt className="order-3 text-sm font-medium text-text-muted">{label}</dt>
            <dd className="order-2 text-3xl font-extrabold tracking-tight text-primary-deep tabular-nums sm:text-4xl">
              {/* Screen readers get the real number at once; the moving digits are hidden from them. */}
              <span aria-hidden="true">{numberFormat.format(Math.round(stats[key] * shown))}</span>
              <span className="visually-hidden">{numberFormat.format(stats[key])}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
