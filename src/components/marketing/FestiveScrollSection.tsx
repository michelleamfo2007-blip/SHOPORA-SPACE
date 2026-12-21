"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./festive-scroll-decor.css";

const STRING_BULB_COUNT = 24;
const TREE_LIGHT_COUNT = 8; /* star + 7 ornaments */

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/** 0→1 as the user scrolls through this section. */
function scrollProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const range = rect.height + vh * 0.35;
  const traveled = vh * 0.82 - rect.top;
  return clamp(traveled / range, 0, 1);
}

function lit(progress: number, index: number, count: number, start: number, end: number) {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  const t = (progress - start) / (end - start);
  return clamp(t * count - index, 0, 1);
}

const BULB_LAYOUT = Array.from({ length: STRING_BULB_COUNT }, (_, i) => {
  const t = i / (STRING_BULB_COUNT - 1);
  const wave = Math.sin(t * Math.PI * 2.3) * 14 + Math.sin(t * Math.PI * 5) * 4;
  const palette = i % 3 === 0 ? "gold" : i % 3 === 1 ? "red" : "green";
  return { left: `${t * 100}%`, top: `calc(${12 + wave}px)`, palette };
});

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 7) % 100}%`,
  sz: 2 + (i % 4),
  dur: 11 + (i % 9),
  drift: -18 + (i % 37),
  delay: -(i * 0.7),
  opacity: 0.35 + (i % 5) * 0.1,
}));

type Props = {
  className?: string;
  children: ReactNode;
};

/**
 * Christmas decor confined to this section: string lights, scroll-lit tree, light snow.
 * Scroll / IntersectionObserver drives --lit on each bulb (no layout shift).
 */
export function FestiveScrollSection({ className = "", children }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const rafRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      setProgress(1);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { root: null, threshold: 0, rootMargin: "0px 0px 10% 0px" }
    );
    io.observe(el);

    const tick = () => {
      if (sectionRef.current) setProgress(scrollProgress(sectionRef.current));
      rafRef.current = 0;
    };

    const onScroll = () => {
      if (!rafRef.current) rafRef.current = window.requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    tick();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [reduceMotion]);

  const p = reduceMotion ? 1 : progress;

  return (
    <section
      ref={sectionRef}
      className={`festive-scroll-section ${reduceMotion ? "festive-scroll-section--reduced-motion" : ""} ${className}`}
      style={{ "--festive-p": p } as CSSProperties}
      aria-label="Festive hero"
    >
      <div className="festive-scroll-decor" aria-hidden>
        <svg className="festive-wire-svg" viewBox="0 0 1200 48" preserveAspectRatio="none">
          <path
            className="festive-wire-path"
            d="M0,32 C150,8 300,40 450,22 S750,38 900,18 S1050,36 1200,24"
          />
        </svg>

        {BULB_LAYOUT.map((b, i) => (
          <span
            key={i}
            className={`festive-bulb festive-bulb--${b.palette}`}
            style={
              {
                left: b.left,
                top: b.top,
                "--lit": lit(p, i, STRING_BULB_COUNT, 0.02, 0.52),
              } as CSSProperties
            }
          />
        ))}

        <div className="festive-tree-slot">
          <svg className="festive-tree-svg" viewBox="0 0 64 80" fill="none">
            <circle
              className="festive-tree-star"
              cx="32"
              cy="6"
              r="4"
              fill="#f4d35e"
              style={
                { "--lit": lit(p, 0, TREE_LIGHT_COUNT, 0.48, 0.98) } as CSSProperties
              }
            />
            <path
              d="M32 10L38 22H48L40 30L43 42L32 35L21 42L24 30L16 22H26L32 10Z"
              fill="#2d6a4f"
            />
            <path
              d="M32 28L41 42H53L43 52L47 66L32 57L17 66L21 52L11 42H23L32 28Z"
              fill="#40916c"
            />
            <path d="M32 52L40 64H52L42 72H22L12 64H24L32 52Z" fill="#1b4332" />
            <rect x="28" y="72" width="8" height="8" rx="1" fill="#6d4c41" />
            {(
              [
                ["28", "36", "2.2", "#e11d48", 1],
                ["36", "32", "2", "#d4a017", 2],
                ["24", "48", "2", "#2563eb", 3],
                ["38", "46", "2.2", "#c73e3a", 4],
                ["32", "44", "1.8", "#f4d35e", 5],
                ["30", "58", "2", "#d4a017", 6],
                ["35", "62", "2", "#e11d48", 7],
              ] as const
            ).map(([cx, cy, r, fill, lightIndex]) => (
              <circle
                key={lightIndex}
                className="festive-tree-light"
                cx={cx}
                cy={cy}
                r={r}
                fill={fill}
                style={
                  {
                    "--lit": lit(p, lightIndex, TREE_LIGHT_COUNT, 0.48, 0.98),
                  } as CSSProperties
                }
              />
            ))}
          </svg>
        </div>

        {inView && !reduceMotion && (
          <div className="festive-snow">
            {SNOWFLAKES.map((f) => (
              <span
                key={f.id}
                className="festive-snowflake"
                style={
                  {
                    left: f.left,
                    "--sz": `${f.sz}px`,
                    "--dur": `${f.dur}s`,
                    "--drift": `${f.drift}px`,
                    "--flake-opacity": f.opacity,
                    animationDelay: `${f.delay}s`,
                    "--snow-play": inView ? "running" : "paused",
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}
      </div>

      <div className="festive-scroll-content">{children}</div>
    </section>
  );
}