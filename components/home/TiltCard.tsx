'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type TiltCardProps = {
  children: ReactNode;
  /** Maximum rotation in degrees on each axis. */
  max?: number;
  /** Show a soft light that follows the pointer. */
  glare?: boolean;
  className?: string;
};

/**
 * Pointer-driven 3D tilt. The transform is written straight to CSS variables with rAF so React
 * never re-renders while the pointer moves. Disabled for touch and reduced-motion users.
 */
export function TiltCard({ children, max = 6, glare = true, className = '' }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let frame = 0;
    let rotateX = 0;
    let rotateY = 0;

    const apply = () => {
      frame = 0;
      el.style.setProperty('--rx', `${rotateX.toFixed(3)}deg`);
      el.style.setProperty('--ry', `${rotateY.toFixed(3)}deg`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      rotateY = (px - 0.5) * max * 2;
      rotateX = -(py - 0.5) * max * 2;
      el.style.setProperty('--mx', `${(px * 100).toFixed(2)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(2)}%`);
      el.classList.add('is-tilting');
      schedule();
    };
    const onLeave = () => {
      rotateX = 0;
      rotateY = 0;
      el.classList.remove('is-tilting');
      schedule();
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [max]);

  return (
    <div ref={ref} className={`tilt-3d ${className}`}>
      {children}
      {glare ? <span className="tilt-glare" aria-hidden="true" /> : null}
    </div>
  );
}
