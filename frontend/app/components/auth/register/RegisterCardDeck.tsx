import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { RegisterStep } from "./register-schema";

const STACK_DEPTH = 4;

export function RegisterCardDeck({
  steps,
  step,
  exitDir = null,
  children,
}: {
  steps: readonly RegisterStep[];
  step: number;
  /** Forward = swipe left (Next); back = swipe right (Back). */
  exitDir?: "forward" | "back" | null;
  children: ReactNode;
}) {
  const visible = steps.slice(step, step + STACK_DEPTH);

  return (
    <div className="register-deck relative mx-auto w-[95%] md:w-full md:max-w-136 lg:max-w-160">
      <style>{`
        .register-deck {
          --fan-x: 0.7rem;
          --fan-y: 0.85rem;
          --fan-rot: 3.5deg;
          --fan-scale: 0.035;
          min-height: min(70vh, 36rem);
        }
        @media (min-width: 768px) {
          .register-deck {
            --fan-x: 2.75rem;
            --fan-y: 1.15rem;
            --fan-rot: 7deg;
            --fan-scale: 0.04;
          }
        }
        @media (min-width: 1024px) {
          .register-deck {
            --fan-x: 3.75rem;
            --fan-y: 1.35rem;
            --fan-rot: 9deg;
            --fan-scale: 0.045;
          }
        }
        .register-deck-stage {
          width: 100%;
          max-width: 20.5rem;
          margin-inline: auto;
        }
        @media (min-width: 768px) {
          .register-deck-stage {
            max-width: 22rem;
            margin-left: 8%;
            margin-right: auto;
          }
        }
        @media (min-width: 1024px) {
          .register-deck-stage {
            max-width: 23rem;
            margin-left: 10%;
          }
        }
        .register-card-shell {
          transform-origin: 42% 88%;
          transition:
            transform 480ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 420ms ease,
            filter 420ms ease;
          will-change: transform, opacity;
        }
        .register-card-shell.is-front {
          transform: translate(0, 0) rotate(-1.5deg) scale(1);
        }
        .register-card-shell.is-depth-1 {
          transform:
            translate(calc(var(--fan-x) * 1), calc(var(--fan-y) * 1))
            rotate(calc(var(--fan-rot) * 1))
            scale(calc(1 - var(--fan-scale) * 1));
        }
        .register-card-shell.is-depth-2 {
          transform:
            translate(calc(var(--fan-x) * 2), calc(var(--fan-y) * 2))
            rotate(calc(var(--fan-rot) * 2))
            scale(calc(1 - var(--fan-scale) * 2));
        }
        .register-card-shell.is-depth-3 {
          transform:
            translate(calc(var(--fan-x) * 3), calc(var(--fan-y) * 3))
            rotate(calc(var(--fan-rot) * 3))
            scale(calc(1 - var(--fan-scale) * 3));
        }
        .register-card-shell.is-exiting-forward {
          transform: translateX(-125%) rotate(-12deg) scale(0.94) !important;
          opacity: 0 !important;
          filter: blur(2px);
          pointer-events: none;
        }
        .register-card-shell.is-exiting-back {
          transform: translateX(125%) rotate(12deg) scale(0.94) !important;
          opacity: 0 !important;
          filter: blur(2px);
          pointer-events: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .register-card-shell {
            transition: opacity 180ms ease;
          }
          .register-card-shell.is-exiting-forward,
          .register-card-shell.is-exiting-back {
            transform: none !important;
            filter: none;
          }
        }
      `}</style>

      <div className="register-deck-stage relative aspect-3/4">
        {visible.map((card, index) => {
          const isFront = index === 0;
          const depth = index;
          return (
            <div
              key={`${card.id}-${step + index}`}
              className={cn(
                "register-card-shell absolute inset-0 overflow-hidden rounded-[28px] shadow-[0_28px_60px_-28px_rgba(1,35,96,0.55)] ring-1 ring-white/10",
                isFront ? "is-front" : `is-depth-${depth}`,
                isFront && exitDir === "forward" && "is-exiting-forward",
                isFront && exitDir === "back" && "is-exiting-back",
              )}
              style={{
                zIndex: STACK_DEPTH - depth,
                opacity: isFront ? 1 : Math.max(0.42, 0.9 - depth * 0.16),
                background: card.gradient,
                pointerEvents: isFront ? "auto" : "none",
              }}
              aria-hidden={!isFront}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-80"
                style={{
                  background:
                    "radial-gradient(ellipse at 80% 12%, rgba(232,163,23,0.22), transparent 42%), linear-gradient(180deg, rgba(0,0,0,0.08) 0%, transparent 28%, rgba(0,0,0,0.45) 100%)",
                }}
              />

              {isFront ? (
                <div className="relative flex h-full flex-col text-white">
                  {children}
                </div>
              ) : (
                <div className="relative flex h-full flex-col p-5 text-white/80">
                  <span className="mx-auto mt-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase backdrop-blur-md">
                    {card.badge}
                  </span>
                  <div className="mt-auto pb-8">
                    <p className="text-lg font-semibold tracking-tight">
                      {card.title}
                    </p>
                    <p className="mt-1 text-xs text-white/50">{card.subtitle}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
