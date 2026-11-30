'use client';

import { useEffect, useRef } from 'react';

type HeroSceneProps = {
  banner: string;
  repo: string;
  stats: string;
  sectionCount: number;
  designCount: number;
};

/**
 * The hero card stack. A slow CSS sway keeps it alive on its own; pointer movement adds a
 * damped 3D rotation, parallax glare and extra depth per layer. The SVG data URIs are generated
 * on the server so the client bundle stays small.
 */
export function HeroScene({ banner, repo, stats, sectionCount, designCount }: HeroSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const inner = innerRef.current;
    if (!scene || !inner) return;

    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const apply = () => {
      frame = 0;
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      inner.style.setProperty('--rx', `${currentY.toFixed(3)}deg`);
      inner.style.setProperty('--ry', `${currentX.toFixed(3)}deg`);
      if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        frame = requestAnimationFrame(apply);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onMove = (event: PointerEvent) => {
      const rect = scene.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      targetX = (px - 0.5) * 20;
      targetY = -(py - 0.5) * 16;
      scene.style.setProperty('--mx', `${(px * 100).toFixed(2)}%`);
      scene.style.setProperty('--my', `${(py * 100).toFixed(2)}%`);
      schedule();
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    scene.addEventListener('pointermove', onMove);
    scene.addEventListener('pointerleave', onLeave);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      scene.removeEventListener('pointermove', onMove);
      scene.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={sceneRef} className="hero-scene relative mx-auto w-full max-w-[35rem]">
      <div className="hero-halo" aria-hidden="true" />
      <div className="hero-ring" aria-hidden="true" />
      <div className="hero-ring hero-ring-2" aria-hidden="true" />

      {[
        { left: '6%', top: '12%', color: '#8b5cf6', delay: '0s' },
        { left: '88%', top: '36%', color: '#ec4899', delay: '-2.4s' },
        { left: '12%', top: '64%', color: '#06b6d4', delay: '-4.8s' },
        { left: '72%', top: '9%', color: '#f59e0b', delay: '-1.2s' },
        { left: '94%', top: '78%', color: '#10b981', delay: '-6s' },
        { left: '42%', top: '93%', color: '#8b5cf6', delay: '-3.6s' },
      ].map((spark) => (
        <span
          key={`${spark.left}-${spark.top}`}
          className="hero-spark"
          style={{
            left: spark.left,
            top: spark.top,
            backgroundColor: spark.color,
            color: spark.color,
            animationDelay: spark.delay,
          }}
          aria-hidden="true"
        />
      ))}

      <div className="hero-scene-sway">
        <div ref={innerRef} className="hero-scene-inner">
          <div className="hero-layer hero-layer-back">
            <div className="hero-frame animate-floaty" style={{ animationDelay: '0.3s' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={banner}
                alt="Terminal profile banner in the Tokyo Night theme"
                width={1200}
                height={280}
                fetchPriority="high"
              />
            </div>
          </div>

          <div className="hero-layer hero-layer-left">
            <div className="hero-frame animate-floaty" style={{ animationDelay: '1.4s' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={repo}
                alt="Featured repository card in the Forest theme"
                width={400}
                height={150}
                loading="lazy"
              />
            </div>
          </div>

          <div className="hero-layer hero-layer-right">
            <div className="hero-frame animate-floaty" style={{ animationDelay: '2.3s' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={stats}
                alt="Rings-style GitHub statistics card in the Midnight theme"
                width={495}
                height={190}
                loading="lazy"
              />
            </div>
          </div>

          <span className="hero-chip hero-chip-a">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {designCount} designs · {sectionCount} sections
          </span>
          <span className="hero-chip hero-chip-b">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live preview
          </span>
          <span className="hero-chip hero-chip-c">
            <span className="flex -space-x-1" aria-hidden="true">
              {['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981'].map((colour) => (
                <span
                  key={colour}
                  className="h-3 w-3 rounded-full ring-2 ring-card"
                  style={{ backgroundColor: colour }}
                />
              ))}
            </span>
            Colour themes
          </span>
        </div>
      </div>

      <div className="hero-glare" aria-hidden="true" />
    </div>
  );
}
