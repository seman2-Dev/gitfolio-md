'use client';

import { useEffect, useRef, useState } from 'react';

/** Counts a whole number up when it first scrolls into view. Non-numeric values render as-is. */
export function CountUp({ value, suffix = '' }: { value: string; suffix?: string }) {
  const target = /^\d+$/.test(value) ? Number(value) : null;
  const [display, setDisplay] = useState(target ?? 0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (target === null) return;
    const el = ref.current;
    if (!el) return;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setDisplay(target);
      return;
    }

    let frame = 0;
    let started = false;
    const run = () => {
      const start = performance.now();
      const duration = 1500;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(target * eased));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !started) {
          started = true;
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {target === null ? value : display}
      {suffix}
    </span>
  );
}
