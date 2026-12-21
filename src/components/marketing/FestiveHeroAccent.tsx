import type { ReactNode } from "react";
import "./festive-hero-accent.css";

const BULBS = 14;

/** Soft garland along the top of the hero — static, no scroll tricks or snow. */
export function FestiveHeroAccent({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`festive-hero-accent ${className}`}>
      <div className="festive-hero-garland" aria-hidden>
        <svg className="h-full w-full" viewBox="0 0 1200 32" preserveAspectRatio="none">
          <path
            className="festive-hero-garland__wire"
            d="M0,22 C200,8 400,26 600,14 S900,24 1200,16"
          />
        </svg>
        {Array.from({ length: BULBS }, (_, i) => {
          const t = i / (BULBS - 1);
          const y = 14 + Math.sin(t * Math.PI * 1.8) * 6;
          return (
            <span
              key={i}
              className="festive-hero-garland__bulb"
              style={{ left: `${t * 100}%`, top: `${y}px` }}
            />
          );
        })}
      </div>
      <div className="festive-hero-accent__inner">{children}</div>
    </section>
  );
}