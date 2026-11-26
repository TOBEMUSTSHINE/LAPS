export default function QuizStyles() {
  return (
    <style>{`
      .quiz-workspace {
        --quiz-ink: #012360;
        --quiz-brand: #012360;
        --quiz-brand-deep: #0d357d;
        --quiz-on-brand: #ffffff;
        --quiz-muted: #64748b;
        --quiz-gold: #E8A317;
        --quiz-gold-deep: #d4920f;
        --quiz-on-gold: #012360;
        --quiz-line: color-mix(in oklab, var(--quiz-ink) 10%, #e8edf5);
        --quiz-soft: color-mix(in oklab, var(--quiz-ink) 6%, white);
        --quiz-glow: color-mix(in oklab, var(--quiz-brand) 32%, transparent);
        --quiz-accent: var(--quiz-brand);
        --quiz-card: #ffffff;
        --quiz-surface: #f7f8fb;
        --quiz-surface-2: #f1f5f9;
        --quiz-rail-0: #ffffff;
        --quiz-rail-1: #f8fafc;
        --quiz-rail-2: #eef3fb;
        --quiz-shadow: rgba(15, 23, 42, 0.28);
        color: var(--quiz-ink);
      }

      .quiz-workspace * {
        box-sizing: border-box;
      }

      .quiz-shell {
        display: grid;
        gap: 0.75rem;
        min-height: calc(100svh - 7.5rem);
      }

      @media (min-width: 1100px) {
        .quiz-shell {
          grid-template-columns: 15.5rem minmax(0, 1fr);
          gap: 0.75rem;
          align-items: start;
          transition: grid-template-columns 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .quiz-shell[data-rail="collapsed"] {
          grid-template-columns: 4.75rem minmax(0, 1fr);
        }
      }

      .quiz-rail {
        position: relative;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: 1.75rem;
        border: 1px solid rgba(15, 23, 42, 0.06);
        background: linear-gradient(180deg, var(--quiz-rail-0) 0%, var(--quiz-rail-1) 55%, var(--quiz-rail-2) 100%);
        box-shadow: 0 18px 40px -28px var(--quiz-shadow);
        padding: 1rem 0.85rem 0.85rem;
        min-height: calc(100svh - 6.5rem);
        animation: quiz-rail-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        transition: padding 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .quiz-shell[data-rail="collapsed"] .quiz-rail {
        padding: 0.85rem 0.55rem;
      }

      .quiz-rail::before {
        content: "";
        position: absolute;
        inset: auto -35% -18% -35%;
        height: 58%;
        background:
          radial-gradient(circle at 50% 30%, color-mix(in oklab, var(--quiz-ink) 22%, transparent), transparent 55%),
          radial-gradient(circle at 18% 82%, color-mix(in oklab, var(--quiz-gold) 16%, transparent), transparent 42%);
        pointer-events: none;
        animation: quiz-orb 8s ease-in-out infinite;
      }

      .quiz-arena {
        position: relative;
        z-index: 1;
        margin-top: auto;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
        padding: 1rem 0.55rem 0.35rem;
        animation: quiz-card-in 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both;
      }

      .quiz-arena-stage {
        position: relative;
        height: 7.25rem;
        display: grid;
        place-items: center;
      }

      .quiz-arena-stage-icon {
        display: grid;
        place-items: center;
        width: 4.75rem;
        height: 4.75rem;
        border-radius: 1.35rem;
        color: var(--quiz-ink);
        background: transparent;
        box-shadow:
          0 0 0 10px color-mix(in oklab, var(--quiz-gold) 28%, white),
          0 0 0 18px color-mix(in oklab, var(--quiz-gold) 12%, transparent);
        animation: quiz-core-breathe 3s ease-in-out infinite;
      }

      .quiz-arena[data-live="true"] .quiz-arena-stage-icon {
        color: var(--quiz-ink);
        background: transparent;
        box-shadow:
          0 0 0 10px color-mix(in oklab, var(--quiz-gold) 34%, white),
          0 0 0 18px color-mix(in oklab, var(--quiz-gold) 16%, transparent);
        animation: quiz-core-breathe 1.6s ease-in-out infinite;
      }

      .quiz-arena[data-collapsed="true"] .quiz-arena-stage {
        height: 4.5rem;
      }

      .quiz-arena[data-collapsed="true"] .quiz-arena-stage-icon {
        width: 2.75rem;
        height: 2.75rem;
        border-radius: 0.95rem;
        box-shadow:
          0 0 0 6px color-mix(in oklab, var(--quiz-gold) 28%, white),
          0 0 0 11px color-mix(in oklab, var(--quiz-gold) 12%, transparent);
      }

      .quiz-arena[data-collapsed="true"] .quiz-arena-stage-icon svg {
        width: 1.15rem;
        height: 1.15rem;
      }

      .quiz-arena-btn--icon {
        width: 2.6rem;
        height: 2.6rem;
        padding: 0;
        margin: 0 auto;
        border-radius: 999px;
      }

      .quiz-arena-copy {
        text-align: center;
        padding: 0 0.25rem;
      }

      .quiz-arena-kicker {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        font-size: 0.65rem;
        font-weight: 750;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: color-mix(in oklab, var(--quiz-ink) 70%, #64748b);
      }

      .quiz-arena-title {
        margin-top: 0.35rem;
        font-size: 0.95rem;
        font-weight: 750;
        letter-spacing: -0.02em;
        color: var(--quiz-ink);
      }

      .quiz-arena-sub {
        margin-top: 0.2rem;
        font-size: 0.68rem;
        font-weight: 600;
        color: #64748b;
      }

      .quiz-arena-meters {
        display: grid;
        gap: 0.35rem;
        padding: 0 0.35rem;
      }

      .quiz-arena-meter {
        height: 0.35rem;
        border-radius: 999px;
        background: rgba(255,255,255,0.7);
        overflow: hidden;
        box-shadow: inset 0 0 0 1px rgba(1, 35, 96, 0.06);
      }

      .quiz-arena-meter span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(90deg, var(--quiz-ink), color-mix(in oklab, var(--quiz-ink) 55%, var(--quiz-gold)));
        transform-origin: left center;
        animation: quiz-meter-fill 1.2s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-arena-meter.delay span { animation-delay: 0.15s; }
      .quiz-arena-meter.delay-2 span { animation-delay: 0.3s; }

      .quiz-arena-actions {
        display: grid;
        gap: 0.4rem;
      }

      .quiz-arena-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        width: 100%;
        border-radius: 0.95rem;
        border: 1px solid rgba(15, 23, 42, 0.08);
        background: rgba(255,255,255,0.78);
        backdrop-filter: blur(8px);
        padding: 0.62rem 0.7rem;
        font-size: 0.75rem;
        font-weight: 700;
        color: var(--quiz-ink);
        cursor: pointer;
        transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, background 0.25s ease;
      }

      .quiz-arena-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 24px -16px rgba(1, 35, 96, 0.45);
      }

      .quiz-arena-btn.primary {
        background: var(--quiz-brand);
        border-color: transparent;
        color: var(--quiz-on-brand);
        box-shadow: 0 14px 28px -14px var(--quiz-glow);
      }

      @keyframes quiz-core-breathe {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.04); }
      }

      @keyframes quiz-meter-fill {
        from { transform: scaleX(0); }
        to { transform: scaleX(1); }
      }

      .quiz-rail-brand {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.35rem 0.35rem 1rem;
        position: relative;
        z-index: 1;
      }

      .quiz-rail-brand-copy {
        min-width: 0;
        flex: 1;
        overflow: hidden;
        opacity: 1;
        max-width: 9rem;
        transition:
          opacity 0.28s ease,
          max-width 0.45s cubic-bezier(0.22, 1, 0.36, 1),
          transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .quiz-shell[data-rail="collapsed"] .quiz-rail-brand {
        flex-direction: column;
        gap: 0.55rem;
        padding-bottom: 0.75rem;
      }

      .quiz-shell[data-rail="collapsed"] .quiz-rail-brand-copy {
        opacity: 0;
        max-width: 0;
        transform: translateX(-6px);
        pointer-events: none;
      }

      .quiz-rail-toggle {
        display: grid;
        place-items: center;
        width: 2rem;
        height: 2rem;
        flex-shrink: 0;
        margin-left: auto;
        border: 1px solid rgba(15, 23, 42, 0.08);
        border-radius: 0.7rem;
        background: rgba(255, 255, 255, 0.8);
        color: var(--quiz-muted);
        cursor: pointer;
        transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease, transform 0.25s ease;
      }

      .quiz-rail-toggle:hover {
        color: var(--quiz-ink);
        border-color: color-mix(in oklab, var(--quiz-ink) 20%, #e2e8f0);
        transform: translateY(-1px);
      }

      .quiz-shell[data-rail="collapsed"] .quiz-rail-toggle {
        margin-left: 0;
      }

      .quiz-rail-mark {
        display: grid;
        place-items: center;
        width: 2.4rem;
        height: 2.4rem;
        flex-shrink: 0;
        border-radius: 0.95rem;
        background: var(--quiz-brand);
        color: var(--quiz-on-brand);
        box-shadow:
          0 0 0 2px color-mix(in oklab, var(--quiz-gold) 55%, transparent),
          0 12px 24px -12px var(--quiz-glow);
        animation: quiz-mark-pop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both;
      }

      .quiz-rail-link-main {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        min-width: 0;
      }

      .quiz-rail-link-label {
        overflow: hidden;
        white-space: nowrap;
        opacity: 1;
        max-width: 9rem;
        transition:
          opacity 0.25s ease,
          max-width 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .quiz-shell[data-rail="collapsed"] .quiz-rail-link {
        justify-content: center;
        padding: 0.72rem 0.35rem;
      }

      .quiz-shell[data-rail="collapsed"] .quiz-rail-link-main {
        justify-content: center;
      }

      .quiz-shell[data-rail="collapsed"] .quiz-rail-link-label,
      .quiz-shell[data-rail="collapsed"] .quiz-rail-badge {
        opacity: 0;
        max-width: 0;
        width: 0;
        padding: 0;
        margin: 0;
        overflow: hidden;
        pointer-events: none;
      }

      .quiz-shell[data-rail="collapsed"] .quiz-rail-link[data-active="true"]::before {
        left: 0.05rem;
      }

      .quiz-rail nav {
        display: grid;
        flex: 0 0 auto;
        gap: 0.3rem;
        position: relative;
        z-index: 1;
      }

      .quiz-rail-link {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        width: 100%;
        border: 0;
        border-radius: 0.7rem;
        background: transparent;
        color: var(--quiz-muted);
        padding: 0.68rem 0.7rem 0.68rem 0.95rem;
        font-size: 0.875rem;
        font-weight: 600;
        text-align: left;
        cursor: pointer;
        transition: color 0.2s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .quiz-rail-link::before {
        content: "";
        position: absolute;
        left: 0.15rem;
        top: 50%;
        width: 0.35rem;
        height: 0.35rem;
        border-radius: 999px;
        background: transparent;
        transform: translateY(-50%) scale(0.6);
        opacity: 0;
        transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease, height 0.25s ease, width 0.25s ease, border-radius 0.25s ease;
      }

      .quiz-rail-link:hover {
        color: var(--quiz-ink);
        transform: translateX(2px);
      }

      .quiz-rail-link[data-active="true"] {
        background: transparent;
        color: var(--quiz-ink);
        font-weight: 720;
        box-shadow: none;
        transform: none;
      }

      .quiz-rail-link[data-active="true"]::before {
        width: 0.22rem;
        height: 1.05rem;
        border-radius: 999px;
        background: var(--quiz-brand);
        opacity: 1;
        transform: translateY(-50%) scale(1);
      }

      .quiz-rail-link[data-active="true"] .quiz-rail-badge {
        background: color-mix(in oklab, var(--quiz-ink) 10%, #eef2ff);
        color: var(--quiz-ink);
      }

      .quiz-rail-badge {
        min-width: 1.4rem;
        height: 1.4rem;
        padding: 0 0.4rem;
        border-radius: 999px;
        background: color-mix(in oklab, var(--quiz-ink) 8%, #eef2ff);
        color: var(--quiz-ink);
        font-size: 0.68rem;
        font-weight: 700;
        display: inline-grid;
        place-items: center;
      }

      .quiz-main {
        min-width: 0;
        animation: quiz-main-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-header {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1rem;
      }

      .quiz-header h1 {
        font-size: clamp(1.55rem, 2.4vw, 2rem);
        font-weight: 700;
        letter-spacing: -0.03em;
        line-height: 1.15;
      }

      .quiz-header p {
        margin-top: 0.25rem;
        color: var(--quiz-muted);
        font-size: 0.9rem;
      }

      .quiz-header-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
      }

      .quiz-chip,
      .quiz-cta {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        border-radius: 999px;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-card);
        padding: 0.55rem 0.95rem;
        font-size: 0.8rem;
        font-weight: 650;
        color: var(--quiz-ink);
        cursor: pointer;
        transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, background 0.25s ease;
      }

      .quiz-chip:hover,
      .quiz-cta:hover {
        transform: translateY(-2px);
        box-shadow: 0 14px 28px -18px var(--quiz-shadow);
      }

      .quiz-cta {
        background: var(--quiz-brand);
        border-color: transparent;
        color: var(--quiz-on-brand);
        box-shadow: 0 16px 30px -16px var(--quiz-glow);
      }

      .quiz-cta-gold {
        background: var(--quiz-gold);
        border-color: transparent;
        color: var(--quiz-on-gold);
        box-shadow: 0 14px 28px -16px color-mix(in oklab, var(--quiz-gold) 40%, transparent);
      }

      .quiz-bento {
        display: grid;
        gap: 1rem;
        grid-template-columns: repeat(12, minmax(0, 1fr));
      }

      .quiz-soft-bento {
        gap: 1.05rem;
      }

      .quiz-soft-card {
        position: relative;
        overflow: hidden;
        border-radius: 1.85rem;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-card);
        box-shadow: 0 18px 42px -30px var(--quiz-shadow);
        padding: 1.2rem 1.25rem;
        animation: quiz-card-in 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
      }

      .quiz-soft-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 24px 48px -28px var(--quiz-shadow);
      }

      .quiz-hero-soft {
        min-height: 12.5rem;
        display: flex;
        flex-direction: column;
        justify-content: center;
        background: var(--quiz-card);
      }

      .quiz-hero-eyebrow {
        font-size: 0.72rem;
        font-weight: 750;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #94a3b8;
      }

      .quiz-hero-title {
        margin-top: 0.55rem;
        max-width: 18ch;
        font-size: clamp(1.65rem, 3vw, 2.35rem);
        font-weight: 780;
        letter-spacing: -0.045em;
        line-height: 1.08;
        color: var(--quiz-ink);
      }

      .quiz-hero-title span {
        color: color-mix(in oklab, var(--quiz-ink) 55%, #64748b);
        font-weight: 650;
      }

      .quiz-hero-sub {
        margin-top: 0.7rem;
        max-width: 42ch;
        font-size: 0.9rem;
        line-height: 1.5;
        color: #64748b;
      }

      .quiz-metric-tile {
        min-height: 11.25rem;
        display: flex;
        flex-direction: column;
      }

      .quiz-metric-icon {
        display: grid;
        place-items: center;
        width: 2.2rem;
        height: 2.2rem;
        border-radius: 999px;
        background: var(--quiz-surface-2);
        color: var(--quiz-ink);
      }

      .quiz-bank-tile {
        padding: 0;
      }

      .quiz-bank-tile-hit {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        min-height: 11.25rem;
        padding: 1.2rem 1.25rem;
        text-align: left;
        border: 0;
        background: transparent;
        cursor: pointer;
        border-radius: inherit;
      }

      .quiz-bank-tile-sub {
        margin-top: 0.3rem;
        font-size: 0.72rem;
        font-weight: 650;
        color: #94a3b8;
      }

      .quiz-bank-deck {
        position: relative;
        width: 2.85rem;
        height: 2.35rem;
        flex-shrink: 0;
      }

      .quiz-bank-deck span {
        position: absolute;
        inset: auto 0 0 auto;
        width: 2.15rem;
        height: 1.7rem;
        border-radius: 0.55rem;
        border: 1px solid rgba(1, 35, 96, 0.08);
        background: #f1f5f9;
        box-shadow: 0 6px 12px -10px rgba(1, 35, 96, 0.35);
      }

      .quiz-bank-deck span:nth-child(1) {
        transform: translate(-10px, -8px) rotate(-8deg);
        opacity: 0.55;
      }

      .quiz-bank-deck span:nth-child(2) {
        transform: translate(-4px, -4px) rotate(-3deg);
        opacity: 0.8;
        background: #e8edf5;
      }

      .quiz-bank-deck span:nth-child(3) {
        background: var(--quiz-brand);
        border-color: transparent;
        box-shadow: 0 10px 18px -12px var(--quiz-glow);
      }

      .quiz-bank-deck span:nth-child(3)::after {
        content: "Q";
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        font-size: 0.7rem;
        font-weight: 780;
        color: var(--quiz-on-brand);
        letter-spacing: -0.02em;
      }

      .quiz-bank-mini-options {
        list-style: none;
        margin: auto 0 0;
        padding: 0.85rem 0 0;
        display: flex;
        flex-direction: column;
        gap: 0.38rem;
      }

      .quiz-bank-mini-options li {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        animation: quiz-card-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-bank-mini-key {
        flex-shrink: 0;
        width: 1.15rem;
        height: 1.15rem;
        border-radius: 999px;
        display: grid;
        place-items: center;
        font-size: 0.58rem;
        font-weight: 750;
        color: var(--quiz-ink, #012360);
        background: #f1f5f9;
      }

      .quiz-bank-mini-track {
        flex: 1;
        height: 0.42rem;
        border-radius: 999px;
        background: #eef1f5;
        overflow: hidden;
      }

      .quiz-bank-mini-fill {
        display: block;
        height: 100%;
        border-radius: inherit;
        transform-origin: left center;
        animation: quiz-pulse-fill 1s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-bank-mini-fill--navy {
        background: var(--quiz-brand);
      }

      .quiz-bank-mini-fill--soft {
        background: color-mix(in oklab, var(--quiz-brand) 55%, transparent);
      }

      .quiz-bank-mini-fill--mute {
        background: color-mix(in oklab, var(--quiz-brand) 28%, transparent);
      }

      .quiz-bank-mini-fill--gold {
        background: var(--quiz-gold);
      }

      .quiz-dot-grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 0.35rem;
      }

      .quiz-dot-grid span {
        aspect-ratio: 1;
        border-radius: 999px;
        background: #e2e8f0;
      }

      .quiz-dot-grid span[data-on="true"] {
        background: var(--quiz-ink);
        box-shadow: 0 0 0 2px color-mix(in oklab, var(--quiz-gold) 35%, transparent);
      }

      .quiz-ring-card {
        display: grid;
        place-items: center;
        min-height: 12.5rem;
      }

      .quiz-ring-wrap {
        position: relative;
        width: 7.5rem;
        height: 7.5rem;
      }

      .quiz-ring-svg {
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
      }

      .quiz-ring-track {
        fill: none;
        stroke: #e8edf5;
        stroke-width: 10;
      }

      .quiz-ring-progress {
        fill: none;
        stroke: var(--quiz-ink);
        stroke-width: 10;
        stroke-linecap: round;
        transition: stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .quiz-ring-center {
        position: absolute;
        inset: 0;
        display: grid;
        place-content: center;
        text-align: center;
      }

      .quiz-ring-center strong {
        font-size: 1.35rem;
        font-weight: 780;
        letter-spacing: -0.04em;
        color: var(--quiz-ink);
      }

      .quiz-ring-center span {
        font-size: 0.65rem;
        font-weight: 650;
        color: #94a3b8;
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }

      .quiz-profit-card {
        min-height: 22rem;
      }

      .quiz-pulse-panel {
        display: flex;
        flex-direction: column;
        gap: 1.1rem;
        margin-top: 0.15rem;
      }

      .quiz-pulse-hero {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 1rem;
        padding: 1rem 1.05rem 0.95rem;
        border-radius: 1.15rem;
        background: linear-gradient(180deg, var(--quiz-surface) 0%, var(--quiz-surface-2) 100%);
      }

      .quiz-pulse-hero-value {
        display: block;
        font-size: 2rem;
        font-weight: 780;
        letter-spacing: -0.045em;
        line-height: 1;
        color: var(--quiz-ink, #012360);
      }

      .quiz-pulse-hero-label {
        display: block;
        margin-top: 0.35rem;
        font-size: 0.72rem;
        font-weight: 650;
        color: #94a3b8;
        text-transform: uppercase;
        letter-spacing: 0.07em;
      }

      .quiz-pulse-wave {
        width: min(46%, 11rem);
        height: 2.75rem;
        overflow: visible;
      }

      .quiz-pulse-wave-track,
      .quiz-pulse-wave-line {
        fill: none;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .quiz-pulse-wave-track {
        stroke: rgba(1, 35, 96, 0.1);
        stroke-width: 3.5;
      }

      .quiz-pulse-wave-line {
        stroke: var(--quiz-ink, #012360);
        stroke-width: 2.6;
        stroke-dasharray: 220;
        stroke-dashoffset: 220;
        animation: quiz-pulse-draw 1.6s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both;
      }

      .quiz-pulse-people {
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
      }

      .quiz-pulse-people-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .quiz-pulse-people-head p {
        font-size: 0.78rem;
        font-weight: 650;
        color: #64748b;
      }

      .quiz-pulse-people-head button {
        border: 0;
        background: transparent;
        padding: 0;
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--quiz-ink, #012360);
        cursor: pointer;
      }

      .quiz-pulse-people-empty {
        font-size: 0.75rem;
        font-weight: 600;
        line-height: 1.4;
        color: #94a3b8;
      }

      .quiz-pulse-avatars {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.35rem;
      }

      .quiz-pulse-avatar-btn {
        border: 0;
        background: transparent;
        padding: 0;
        cursor: pointer;
        border-radius: 999px;
        transition: transform 0.2s ease;
      }

      .quiz-pulse-avatar-btn:hover {
        transform: translateY(-2px) scale(1.04);
      }

      .quiz-pulse-avatar {
        ring: 2px;
        box-shadow: 0 0 0 2px #fff;
      }

      .quiz-pulse-avatar-more {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 1.75rem;
        height: 1.75rem;
        padding: 0 0.45rem;
        border-radius: 999px;
        border: 1px solid var(--quiz-line, rgba(15, 23, 42, 0.08));
        background: var(--quiz-surface, #f7f8fb);
        color: var(--quiz-ink, #012360);
        font-size: 0.68rem;
        font-weight: 750;
        cursor: pointer;
      }

      .quiz-pulse-popup {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        padding-top: 0.25rem;
      }

      .quiz-pulse-popup-avatar {
        box-shadow: 0 0 0 3px color-mix(in oklab, var(--quiz-brand, #012360) 16%, white);
      }

      .quiz-pulse-popup-meta {
        width: 100%;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.65rem 0.85rem;
      }

      .quiz-pulse-popup-meta div {
        min-width: 0;
      }

      .quiz-pulse-popup-meta dt {
        font-size: 0.65rem;
        font-weight: 720;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: #94a3b8;
      }

      .quiz-pulse-popup-meta dd {
        margin-top: 0.15rem;
        font-size: 0.85rem;
        font-weight: 650;
        color: var(--quiz-ink, #012360);
        word-break: break-word;
      }

      .quiz-pulse-lanes {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }

      .quiz-pulse-lanes li {
        animation: quiz-card-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-pulse-lane-meta {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 0.35rem;
      }

      .quiz-pulse-lane-meta span {
        font-size: 0.78rem;
        font-weight: 600;
        color: #64748b;
      }

      .quiz-pulse-lane-meta strong {
        font-size: 0.9rem;
        font-weight: 750;
        letter-spacing: -0.02em;
        color: var(--quiz-ink, #012360);
      }

      .quiz-pulse-lane-track {
        height: 0.55rem;
        border-radius: 999px;
        background: #eef1f5;
        overflow: hidden;
      }

      .quiz-pulse-lane-fill {
        display: block;
        height: 100%;
        border-radius: inherit;
        transform-origin: left center;
        animation: quiz-pulse-fill 1.1s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-pulse-lane-fill--navy {
        background: var(--quiz-brand);
      }

      .quiz-pulse-lane-fill--soft {
        background: color-mix(in oklab, var(--quiz-brand) 55%, transparent);
      }

      .quiz-pulse-lane-fill--gold {
        background: var(--quiz-gold);
      }

      .quiz-pulse-lane-fill--mute {
        background: color-mix(in oklab, var(--quiz-brand) 28%, transparent);
      }

      .quiz-activity-card {
        min-height: 22rem;
      }

      .quiz-search {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        border-radius: 999px;
        background: var(--quiz-surface);
        padding: 0.7rem 0.95rem;
        margin-bottom: 0.75rem;
      }

      .quiz-search input {
        width: 100%;
        border: 0;
        background: transparent;
        outline: none;
        font-size: 0.875rem;
        color: var(--quiz-ink);
      }

      .quiz-filter-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin-bottom: 0.9rem;
      }

      .quiz-filter {
        border: 0;
        border-radius: 999px;
        background: #f1f5f9;
        color: #475569;
        padding: 0.4rem 0.75rem;
        font-size: 0.72rem;
        font-weight: 700;
        cursor: pointer;
      }

      .quiz-filter[data-on="true"] {
        background: var(--quiz-ink);
        color: white;
      }

      .quiz-activity-grid {
        display: grid;
        gap: 0.7rem;
        grid-template-columns: 1fr;
        margin-bottom: 0.35rem;
      }

      @media (min-width: 640px) {
        .quiz-activity-grid {
          grid-template-columns: 0.9fr 1.1fr;
        }
      }

      .quiz-activity-mini,
      .quiz-activity-cta {
        border-radius: 1.35rem;
        background: var(--quiz-surface);
        padding: 0.9rem;
      }

      .quiz-activity-cta {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        text-align: left;
        border: 0;
        cursor: pointer;
        transition: transform 0.25s ease, background 0.25s ease;
      }

      .quiz-activity-cta:hover {
        transform: translateY(-2px);
        background: #eef2f7;
      }

      .quiz-activity-cta-icon {
        display: grid;
        place-items: center;
        width: 2.6rem;
        height: 2.6rem;
        border-radius: 999px;
        background: var(--quiz-brand);
        color: var(--quiz-on-brand);
        box-shadow: 0 0 0 3px color-mix(in oklab, var(--quiz-gold) 40%, transparent);
      }

      .quiz-card {
        position: relative;
        overflow: hidden;
        border-radius: 1.75rem;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-card);
        box-shadow: 0 18px 40px -30px var(--quiz-shadow);
        padding: 1.1rem 1.15rem;
        transform-origin: center;
        animation: quiz-card-in 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
      }

      .quiz-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 24px 48px -28px var(--quiz-shadow);
      }

      .quiz-card::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.45) 50%, transparent 70%);
        transform: translateX(-120%);
        pointer-events: none;
      }

      .quiz-card:hover::after {
        animation: quiz-sheen 1.1s ease;
      }

      .quiz-card[data-tone="accent"] {
        background:
          radial-gradient(circle at 85% 15%, rgba(255,255,255,0.2), transparent 35%),
          linear-gradient(145deg, var(--quiz-brand-deep), var(--quiz-brand));
        color: var(--quiz-on-brand);
        border-color: transparent;
        box-shadow:
          0 0 0 1px color-mix(in oklab, var(--quiz-gold) 35%, transparent),
          0 28px 50px -24px var(--quiz-glow);
      }

      .quiz-card[data-tone="accent"] .quiz-muted,
      .quiz-card[data-tone="accent"] .text-muted-foreground {
        color: rgba(255, 255, 255, 0.72) !important;
      }

      .quiz-span-3 { grid-column: span 12; }
      .quiz-span-4 { grid-column: span 12; }
      .quiz-span-5 { grid-column: span 12; }
      .quiz-span-6 { grid-column: span 12; }
      .quiz-span-7 { grid-column: span 12; }
      .quiz-span-8 { grid-column: span 12; }
      .quiz-span-9 { grid-column: span 12; }

      @media (min-width: 760px) {
        .quiz-span-3 { grid-column: span 6; }
        .quiz-span-4 { grid-column: span 6; }
        .quiz-span-5 { grid-column: span 6; }
        .quiz-span-6 { grid-column: span 6; }
        .quiz-span-7 { grid-column: span 12; }
        .quiz-span-8 { grid-column: span 12; }
        .quiz-span-9 { grid-column: span 12; }
      }

      @media (min-width: 1100px) {
        .quiz-span-3 { grid-column: span 3; }
        .quiz-span-4 { grid-column: span 4; }
        .quiz-span-5 { grid-column: span 5; }
        .quiz-span-6 { grid-column: span 6; }
        .quiz-span-7 { grid-column: span 7; }
        .quiz-span-8 { grid-column: span 8; }
        .quiz-span-9 { grid-column: span 9; }
      }

      .quiz-kpi-value {
        font-size: clamp(1.85rem, 3vw, 2.35rem);
        font-weight: 750;
        letter-spacing: -0.04em;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .quiz-kpi {
        display: flex;
        flex-direction: column;
        min-height: 11.5rem;
        background:
          radial-gradient(circle at 100% 0%, color-mix(in oklab, var(--kpi-accent, #012360) 10%, transparent), transparent 42%),
          linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%);
      }

      .quiz-kpi-icon {
        display: grid;
        place-items: center;
        width: 2.35rem;
        height: 2.35rem;
        border-radius: 0.9rem;
        background: color-mix(in oklab, var(--kpi-accent, #012360) 10%, white);
        color: var(--kpi-accent, #012360);
        box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--kpi-accent, #012360) 10%, transparent);
        transition: transform 0.45s cubic-bezier(0.34, 1.4, 0.64, 1);
      }

      .quiz-kpi:hover .quiz-kpi-icon {
        transform: scale(1.08) rotate(-6deg);
      }

      .quiz-kpi-delta {
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        border-radius: 999px;
        padding: 0.18rem 0.5rem;
        font-size: 0.68rem;
        font-weight: 700;
        background: color-mix(in oklab, #10b981 14%, white);
        color: #047857;
      }

      .quiz-kpi-delta[data-down="true"] {
        background: color-mix(in oklab, #f43f5e 12%, white);
        color: #be123c;
      }

      .quiz-spark {
        height: 3.25rem;
        margin-top: auto;
        padding-top: 0.85rem;
      }

      .quiz-trend {
        min-height: 22rem;
        padding: 1.25rem 1.25rem 1rem;
        background:
          radial-gradient(circle at 12% 0%, color-mix(in oklab, var(--quiz-ink) 7%, transparent), transparent 34%),
          radial-gradient(circle at 88% 8%, color-mix(in oklab, var(--quiz-gold) 8%, transparent), transparent 30%),
          #fff;
      }

      .quiz-trend-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }

      .quiz-legend-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        border-radius: 999px;
        border: 1px solid rgba(15, 23, 42, 0.06);
        background: #f8fafc;
        padding: 0.35rem 0.7rem;
        font-size: 0.72rem;
        font-weight: 650;
        color: #334155;
        animation: quiz-row-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-legend-dot {
        width: 0.55rem;
        height: 0.55rem;
        border-radius: 999px;
        box-shadow: 0 0 0 3px color-mix(in oklab, var(--dot, var(--quiz-ink)) 18%, transparent);
        background: var(--dot, var(--quiz-ink));
      }

      .quiz-trend-chart {
        height: 16.5rem;
        margin-top: 0.35rem;
      }

      .quiz-trend-chart .recharts-cartesian-grid-horizontal line {
        stroke: #eef2f7;
      }

      .quiz-trend-chart .recharts-area-dot {
        transition: r 0.2s ease, filter 0.2s ease;
      }

      .quiz-trend-chart .recharts-area-dots circle:hover {
        filter: drop-shadow(0 0 6px color-mix(in oklab, var(--quiz-ink) 40%, transparent));
      }

      .quiz-trend-tooltip {
        border-radius: 1rem !important;
        border: 1px solid rgba(15, 23, 42, 0.06) !important;
        background: rgba(255, 255, 255, 0.96) !important;
        backdrop-filter: blur(10px);
        box-shadow: 0 18px 40px -22px rgba(1, 35, 96, 0.45) !important;
        padding: 0.7rem 0.85rem !important;
      }

      .quiz-progress {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 0.3rem;
        margin-top: 0.9rem;
      }

      .quiz-progress span {
        height: 0.42rem;
        border-radius: 999px;
        background: color-mix(in oklab, var(--quiz-ink) 10%, #e2e8f0);
        overflow: hidden;
        position: relative;
      }

      .quiz-progress span[data-on="true"] {
        background: var(--quiz-ink);
      }

      .quiz-progress span[data-on="true"]::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent);
        animation: quiz-bar-shine 1.8s ease-in-out infinite;
      }

      .quiz-card[data-tone="accent"] .quiz-progress span {
        background: rgba(255,255,255,0.22);
      }

      .quiz-card[data-tone="accent"] .quiz-progress span[data-on="true"] {
        background: var(--quiz-gold);
      }

      .quiz-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        border-radius: 999px;
        padding: 0.22rem 0.55rem;
        font-size: 0.68rem;
        font-weight: 700;
        background: color-mix(in oklab, var(--quiz-ink) 8%, white);
        color: var(--quiz-ink);
      }

      .quiz-pill-gold {
        background: color-mix(in oklab, var(--quiz-gold) 22%, white);
        color: var(--quiz-ink);
      }

      .quiz-card[data-tone="accent"] .quiz-pill {
        background: color-mix(in oklab, var(--quiz-gold) 88%, white);
        color: var(--quiz-ink);
      }

      .quiz-list-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.7rem 0.15rem;
        border-bottom: 1px solid rgba(15, 23, 42, 0.05);
        animation: quiz-row-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-list-row:last-child {
        border-bottom: 0;
      }

      .quiz-avatar {
        width: 2rem;
        height: 2rem;
        border-radius: 999px;
        display: grid;
        place-items: center;
        font-size: 0.72rem;
        font-weight: 700;
        color: white;
        background: linear-gradient(145deg, #0d357d, var(--quiz-ink));
        color: white;
        box-shadow: 0 8px 16px -10px var(--quiz-glow);
      }

      .quiz-panel-wrap {
        border-radius: 1.75rem;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-card);
        box-shadow: 0 18px 40px -30px var(--quiz-shadow);
        padding: 1rem;
        animation: quiz-card-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-panel-wrap .rounded-2xl.border.bg-white {
        border-color: var(--quiz-line);
        background: var(--quiz-card) !important;
        box-shadow: none;
        color: var(--quiz-ink);
      }

      .quiz-panel-wrap:has(.quiz-bank) {
        padding: 1.15rem;
        background: var(--quiz-surface);
        border: 0;
        box-shadow: none;
      }

      .quiz-panel-wrap:has(.quiz-comp) {
        padding: 0;
        overflow: hidden;
        background: var(--quiz-card);
      }

      .quiz-comp {
        display: flex;
        flex-direction: column;
        width: 100%;
      }

      .quiz-comp-create {
        padding: 1rem 1.15rem;
        border-bottom: 1px solid var(--quiz-line);
        background: var(--quiz-card);
      }

      .quiz-comp-create-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(8.5rem, 10.5rem) auto;
        gap: 0.55rem;
        align-items: center;
      }

      .quiz-comp-create-meta {
        margin-top: 0.65rem;
        display: grid;
        gap: 0.55rem;
      }

      .quiz-comp-select,
      .quiz-comp-title-input {
        height: 2.55rem;
        border-radius: 999px;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-surface);
        padding: 0 0.95rem;
        font-size: 0.875rem;
        color: var(--quiz-ink);
        outline: none;
      }

      .quiz-comp-select:focus,
      .quiz-comp-title-input:focus {
        border-color: color-mix(in oklab, var(--quiz-brand) 35%, transparent);
        background: var(--quiz-card);
        box-shadow: 0 0 0 3px color-mix(in oklab, var(--quiz-brand) 12%, transparent);
      }

      .quiz-comp-create-btn:disabled {
        opacity: 0.55;
        cursor: not-allowed;
        transform: none;
      }

      .quiz-comp-levels {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }

      .quiz-comp-level {
        border-radius: 999px;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-surface);
        color: var(--quiz-muted);
        padding: 0.35rem 0.7rem;
        font-size: 0.72rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
      }

      .quiz-comp-level[data-on="true"] {
        background: color-mix(in oklab, var(--quiz-brand) 12%, var(--quiz-card));
        border-color: color-mix(in oklab, var(--quiz-brand) 28%, transparent);
        color: var(--quiz-ink);
      }

      .quiz-comp-strip {
        display: flex;
        gap: 0.55rem;
        overflow-x: auto;
        padding: 0.75rem 1.15rem;
        border-bottom: 1px solid var(--quiz-line);
        background: var(--quiz-surface);
        scrollbar-width: thin;
      }

      .quiz-comp-empty {
        width: 100%;
        padding: 0.55rem 0.25rem;
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--quiz-muted);
      }

      .quiz-comp-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        flex: 0 0 auto;
        min-width: 12.5rem;
        max-width: 17rem;
        border-radius: 1.05rem;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-card);
        padding: 0.4rem 0.4rem 0.4rem 0.55rem;
        text-align: left;
        transition: border-color 0.2s ease, transform 0.25s ease, box-shadow 0.25s ease;
      }

      .quiz-comp-chip:hover {
        transform: translateY(-1px);
      }

      .quiz-comp-chip.is-active {
        border-color: color-mix(in oklab, var(--quiz-brand) 40%, transparent);
        box-shadow: 0 10px 24px -18px var(--quiz-shadow);
      }

      .quiz-comp-chip.is-new {
        animation: quiz-comp-pop 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .quiz-comp-chip-main {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        min-width: 0;
        flex: 1;
        border: 0;
        background: transparent;
        padding: 0.25rem 0.2rem;
        text-align: left;
        cursor: pointer;
      }

      .quiz-comp-chip-delete {
        display: grid;
        place-items: center;
        width: 1.85rem;
        height: 1.85rem;
        flex-shrink: 0;
        border: 0;
        border-radius: 0.7rem;
        background: transparent;
        color: #94a3b8;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }

      .quiz-comp-chip-delete:hover {
        background: color-mix(in oklab, #dc2626 12%, white);
        color: #dc2626;
      }

      .quiz-comp-chip-icon {
        display: grid;
        place-items: center;
        width: 1.85rem;
        height: 1.85rem;
        border-radius: 0.7rem;
        background: var(--quiz-surface-2);
        color: var(--quiz-brand);
        flex-shrink: 0;
      }

      .quiz-comp-chip-copy {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
      }

      .quiz-comp-chip-copy strong {
        font-size: 0.82rem;
        font-weight: 720;
        color: var(--quiz-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .quiz-comp-chip-copy small {
        font-size: 0.68rem;
        font-weight: 600;
        color: var(--quiz-muted);
      }

      .quiz-comp-workspace {
        padding: 1.05rem 1.15rem 1.35rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .quiz-comp-workspace--empty {
        align-items: center;
        justify-content: center;
        gap: 0.65rem;
        min-height: 14rem;
        text-align: center;
        color: var(--quiz-muted);
        font-size: 0.875rem;
        font-weight: 600;
      }

      .quiz-comp-workspace-head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.85rem;
      }

      .quiz-comp-workspace-head h3 {
        font-size: 1.25rem;
        font-weight: 760;
        letter-spacing: -0.03em;
        color: var(--quiz-ink);
      }

      .quiz-comp-workspace-head p {
        margin-top: 0.25rem;
        font-size: 0.8rem;
        color: var(--quiz-muted);
      }

      .quiz-comp-workspace-head strong {
        color: var(--quiz-ink);
        font-weight: 720;
      }

      .quiz-comp-workspace-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }

      .quiz-comp-danger {
        color: #b91c1c !important;
        border-color: #fecaca !important;
      }

      .quiz-comp-fields {
        display: grid;
        gap: 0.75rem;
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      .quiz-comp-field {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        min-width: 0;
      }

      .quiz-comp-field > span {
        font-size: 0.68rem;
        font-weight: 720;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--quiz-muted);
      }

      .quiz-comp-field textarea {
        min-height: 6.5rem;
        border-radius: 1rem;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-surface);
        padding: 0.75rem 0.85rem;
        font-size: 0.875rem;
        color: var(--quiz-ink);
        resize: vertical;
      }

      .quiz-comp-stages-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 0.55rem;
      }

      .quiz-comp-stages-head h4,
      .quiz-comp-composer h4 {
        font-size: 0.95rem;
        font-weight: 720;
        color: var(--quiz-ink);
      }

      .quiz-comp-stages-head p {
        font-size: 0.72rem;
        font-weight: 650;
        color: var(--quiz-muted);
      }

      .quiz-comp-stage-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .quiz-comp-stage {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.65rem;
        padding: 0.8rem 0.9rem;
        border-radius: 1.05rem;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-surface);
      }

      .quiz-comp-stage-title {
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--quiz-ink);
      }

      .quiz-comp-stage-title span {
        margin-left: 0.4rem;
        font-size: 0.72rem;
        font-weight: 650;
        color: var(--quiz-muted);
        text-transform: lowercase;
      }

      .quiz-comp-stage-meta {
        margin-top: 0.2rem;
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--quiz-muted);
      }

      .quiz-comp-stage-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }

      .quiz-comp-composer {
        display: flex;
        flex-direction: column;
        gap: 0.7rem;
        padding: 1rem;
        border-radius: 1.2rem;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-surface);
      }

      .quiz-comp-composer-grid {
        display: grid;
        gap: 0.55rem;
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }

      .quiz-comp-questions > p {
        font-size: 0.72rem;
        font-weight: 720;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--quiz-muted);
        margin-bottom: 0.4rem;
      }

      .quiz-comp-questions-list {
        max-height: 11rem;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        padding: 0.55rem;
        border-radius: 0.9rem;
        background: var(--quiz-card);
        border: 1px solid var(--quiz-line);
      }

      .quiz-comp-question {
        display: flex;
        align-items: flex-start;
        gap: 0.5rem;
        font-size: 0.78rem;
        color: var(--quiz-ink);
        line-height: 1.35;
      }

      @keyframes quiz-comp-pop {
        from {
          opacity: 0;
          transform: translateY(-8px) scale(0.96);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }

      @media (max-width: 980px) {
        .quiz-comp-create-row {
          grid-template-columns: 1fr;
        }

        .quiz-comp-create-btn {
          width: 100%;
          justify-content: center;
        }

        .quiz-comp-fields {
          grid-template-columns: 1fr;
        }

        .quiz-comp-composer-grid {
          grid-template-columns: 1fr 1fr;
        }
      }

      @media (max-width: 560px) {
        .quiz-comp-composer-grid {
          grid-template-columns: 1fr;
        }

        .quiz-comp-workspace-actions {
          width: 100%;
        }

        .quiz-comp-workspace-actions .quiz-cta,
        .quiz-comp-workspace-actions .quiz-chip {
          flex: 1 1 calc(50% - 0.45rem);
          justify-content: center;
        }
      }

      .quiz-bank {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .quiz-bank-stats {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.85rem 1.1rem;
        padding: 1rem 1.15rem;
        border-radius: 1.5rem;
        background: var(--quiz-card);
        border: 1px solid var(--quiz-line);
        box-shadow: 0 14px 32px -28px var(--quiz-shadow);
      }

      .quiz-bank-stat {
        display: flex;
        align-items: center;
        gap: 0.7rem;
      }

      .quiz-bank-stat strong {
        display: block;
        font-size: 1.2rem;
        font-weight: 780;
        letter-spacing: -0.03em;
        line-height: 1;
        color: var(--quiz-ink, #012360);
      }

      .quiz-bank-stat span {
        font-size: 0.7rem;
        font-weight: 650;
        color: #94a3b8;
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }

      .quiz-bank-stat--compact {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.25rem;
        min-width: 3.25rem;
      }

      .quiz-bank-stat-icon {
        display: grid;
        place-items: center;
        width: 2.35rem;
        height: 2.35rem;
        border-radius: 999px;
        background: #f1f5f9;
        color: var(--quiz-ink, #012360);
      }

      .quiz-bank-stat-split {
        width: 1px;
        height: 2rem;
        background: #e2e8f0;
      }

      .quiz-bank-stats-actions {
        margin-left: auto;
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }

      .quiz-bank-diff {
        display: inline-flex;
        align-items: center;
        border-radius: 999px;
        padding: 0.15rem 0.5rem;
        font-size: 0.65rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }

      .quiz-bank-diff--easy {
        background: #ecfdf5;
        color: #047857;
      }

      .quiz-bank-diff--medium {
        background: #eff6ff;
        color: #1d4ed8;
      }

      .quiz-bank-diff--hard {
        background: color-mix(in oklab, var(--quiz-gold, #e8a317) 18%, white);
        color: #92400e;
      }

      .quiz-bank-import {
        padding: 1rem 1.15rem;
        border-radius: 1.5rem;
        background: var(--quiz-card);
        border: 1px solid var(--quiz-line);
      }

      .quiz-bank-grid {
        display: grid;
        gap: 1rem;
        grid-template-columns: 1.15fr 0.85fr;
      }

      .quiz-bank-list-card,
      .quiz-bank-editor {
        border-radius: 1.5rem;
        background: var(--quiz-card);
        border: 1px solid var(--quiz-line);
        box-shadow: 0 14px 32px -28px var(--quiz-shadow);
        padding: 1rem 1.1rem;
      }

      .quiz-bank-toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
        margin-bottom: 0.85rem;
      }

      .quiz-bank-search {
        flex: 1;
        min-width: 12rem;
        margin-bottom: 0;
      }

      .quiz-bank-select,
      .quiz-bank-input,
      .quiz-bank-textarea {
        border-radius: 0.9rem;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-surface);
        padding: 0.65rem 0.85rem;
        font-size: 0.875rem;
        color: var(--quiz-ink);
        outline: none;
        transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
      }

      .quiz-bank-select:focus,
      .quiz-bank-input:focus,
      .quiz-bank-textarea:focus {
        border-color: color-mix(in oklab, var(--quiz-brand) 35%, transparent);
        background: var(--quiz-card);
        box-shadow: 0 0 0 3px color-mix(in oklab, var(--quiz-brand) 14%, transparent);
      }

      .quiz-bank-select {
        min-height: 2.65rem;
        padding-right: 1.75rem;
      }

      .quiz-bank-select--block,
      .quiz-bank-input,
      .quiz-bank-textarea {
        width: 100%;
      }

      .quiz-bank-textarea {
        resize: vertical;
        min-height: 4.5rem;
        line-height: 1.45;
      }

      .quiz-bank-list {
        max-height: 34rem;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
        padding-right: 0.15rem;
      }

      .quiz-bank-row {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        padding: 0.85rem 0.9rem;
        border-radius: 1.15rem;
        background: var(--quiz-surface);
        animation: quiz-card-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        transition: background 0.2s ease, transform 0.25s ease;
      }

      .quiz-bank-row:hover {
        background: var(--quiz-surface-2);
        transform: translateY(-1px);
      }

      .quiz-bank-row-index {
        flex-shrink: 0;
        width: 2rem;
        height: 2rem;
        border-radius: 0.75rem;
        display: grid;
        place-items: center;
        font-size: 0.7rem;
        font-weight: 750;
        color: var(--quiz-ink);
        background: var(--quiz-card);
        border: 1px solid var(--quiz-line);
      }

      .quiz-bank-prompt {
        font-size: 0.9rem;
        font-weight: 650;
        color: var(--quiz-ink);
        line-height: 1.4;
      }

      .quiz-bank-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.35rem 0.55rem;
        margin-top: 0.4rem;
        font-size: 0.72rem;
        font-weight: 600;
        color: #94a3b8;
      }

      .quiz-bank-answer {
        margin-top: 0.4rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: color-mix(in oklab, var(--quiz-ink, #012360) 70%, #64748b);
      }

      .quiz-bank-row-actions {
        display: flex;
        gap: 0.3rem;
        flex-shrink: 0;
      }

      .quiz-bank-icon-btn {
        display: grid;
        place-items: center;
        width: 2rem;
        height: 2rem;
        border-radius: 999px;
        border: 1px solid rgba(15, 23, 42, 0.08);
        background: #fff;
        color: #64748b;
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
      }

      .quiz-bank-icon-btn:hover {
        color: var(--quiz-ink, #012360);
        border-color: color-mix(in oklab, var(--quiz-ink, #012360) 25%, #e2e8f0);
      }

      .quiz-bank-icon-btn--danger:hover {
        color: #b91c1c;
        border-color: #fecaca;
        background: #fef2f2;
      }

      .quiz-bank-empty {
        padding: 3rem 1rem;
        text-align: center;
        font-size: 0.875rem;
        font-weight: 600;
        color: #94a3b8;
      }

      .quiz-bank-editor {
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
        align-self: start;
        position: sticky;
        top: 5rem;
      }

      .quiz-bank-field {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }

      .quiz-bank-field > span {
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #94a3b8;
      }

      .quiz-bank-fields {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.65rem;
      }

      .quiz-bank-hint {
        margin: -0.1rem 0 0.55rem;
        font-size: 0.75rem;
        font-weight: 500;
        color: #94a3b8;
        line-height: 1.4;
      }

      .quiz-bank-hint strong {
        color: #64748b;
        font-weight: 700;
      }

      .quiz-bank-options {
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
      }

      .quiz-bank-option {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        padding: 0.4rem 0.5rem 0.4rem 0.45rem;
        border-radius: 0.95rem;
        border: 1px solid transparent;
        background: var(--quiz-surface);
        transition: border-color 0.2s ease, background 0.2s ease;
      }

      .quiz-bank-option[data-correct="true"] {
        border-color: color-mix(in oklab, var(--quiz-brand) 28%, transparent);
        background: color-mix(in oklab, var(--quiz-brand) 10%, var(--quiz-card));
      }

      .quiz-bank-option-key {
        flex-shrink: 0;
        width: 1.7rem;
        height: 1.7rem;
        border-radius: 999px;
        display: grid;
        place-items: center;
        font-size: 0.7rem;
        font-weight: 750;
        color: var(--quiz-ink);
        background: var(--quiz-card);
        border: 1px solid var(--quiz-line);
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
      }

      .quiz-bank-option-key[data-correct="true"] {
        background: var(--quiz-brand);
        border-color: transparent;
        color: var(--quiz-on-brand);
      }

      .quiz-bank-mark {
        flex-shrink: 0;
        border-radius: 999px;
        border: 1px solid var(--quiz-line);
        background: var(--quiz-card);
        padding: 0.35rem 0.7rem;
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.02em;
        color: var(--quiz-muted);
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
      }

      .quiz-bank-mark:hover {
        color: var(--quiz-ink);
        border-color: color-mix(in oklab, var(--quiz-brand) 25%, transparent);
      }

      .quiz-bank-mark[data-active="true"] {
        background: var(--quiz-brand);
        border-color: transparent;
        color: var(--quiz-on-brand);
      }

      .quiz-bank-correct-summary {
        margin-top: 0.55rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--quiz-muted);
      }

      .quiz-bank-correct-summary strong {
        color: var(--quiz-ink);
        font-weight: 750;
      }

      .quiz-bank-option .quiz-bank-input {
        border: 0;
        background: transparent;
        padding-left: 0;
        box-shadow: none;
      }

      .quiz-bank-option .quiz-bank-input:focus {
        box-shadow: none;
        background: transparent;
      }

      @media (max-width: 980px) {
        .quiz-panel-wrap:has(.quiz-bank) {
          width: 98%;
          max-width: 98%;
          margin-inline: auto;
          padding: 0;
          background: transparent;
          border: 0;
          box-shadow: none;
        }

        .quiz-bank {
          width: 100%;
          gap: 0.85rem;
        }

        .quiz-bank-grid {
          grid-template-columns: 1fr;
          gap: 0.85rem;
          width: 100%;
        }

        .quiz-bank-stats,
        .quiz-bank-import,
        .quiz-bank-list-card,
        .quiz-bank-editor {
          width: 100%;
          margin-inline: 0;
          border-radius: 1.25rem;
          padding: 0.95rem 1rem;
        }

        .quiz-bank-editor {
          position: static;
        }

        .quiz-bank-stats {
          gap: 0.7rem 0.85rem;
        }

        .quiz-bank-stats-actions {
          margin-left: 0;
          width: 100%;
        }

        .quiz-bank-stats-actions .quiz-chip,
        .quiz-bank-stats-actions .quiz-cta {
          flex: 1 1 auto;
          justify-content: center;
        }

        .quiz-bank-toolbar {
          flex-direction: column;
          align-items: stretch;
        }

        .quiz-bank-search {
          width: 100%;
          min-width: 0;
        }

        .quiz-bank-select {
          width: 100%;
        }

        .quiz-bank-fields {
          grid-template-columns: 1fr 1fr;
          gap: 0.55rem;
        }

        .quiz-bank-option {
          flex-wrap: wrap;
          gap: 0.45rem 0.5rem;
          padding: 0.55rem 0.6rem;
        }

        .quiz-bank-option .quiz-bank-input {
          flex: 1 1 calc(100% - 2.4rem);
          min-width: 0;
        }

        .quiz-bank-mark {
          width: 100%;
          justify-content: center;
          text-align: center;
        }

        .quiz-bank-list {
          max-height: none;
        }

        .quiz-bank-row {
          padding: 0.8rem 0.75rem;
        }
      }

      @media (max-width: 420px) {
        .quiz-bank-fields {
          grid-template-columns: 1fr;
        }

        .quiz-bank-stat-split {
          display: none;
        }
      }

      .quiz-live-dot {
        width: 0.55rem;
        height: 0.55rem;
        border-radius: 999px;
        background: #34d399;
        box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55);
        animation: quiz-pulse 1.6s ease-out infinite;
      }

      .quiz-mobile-tabs {
        display: flex;
        gap: 0.4rem;
        overflow-x: auto;
        padding-bottom: 0.2rem;
        margin-bottom: 0.85rem;
        scrollbar-width: none;
      }

      .quiz-mobile-tabs::-webkit-scrollbar { display: none; }

      @media (min-width: 1100px) {
        .quiz-mobile-tabs { display: none; }
        .quiz-rail { position: sticky; top: 4.75rem; }
      }

      @media (max-width: 1099px) {
        .quiz-rail { display: none; }

        .quiz-shell {
          grid-template-columns: minmax(0, 1fr);
          gap: 0;
        }

        .quiz-main {
          width: 100%;
        }

        .quiz-panel-wrap {
          width: 100%;
          max-width: 100%;
          margin-inline: 0;
        }

        .quiz-panel-wrap:has(.quiz-comp) {
          width: 100%;
          border-radius: 1.35rem;
        }
      }

      @keyframes quiz-rail-in {
        from { opacity: 0; transform: translateX(-18px) scale(0.98); }
        to { opacity: 1; transform: none; }
      }

      @keyframes quiz-main-in {
        from { opacity: 0; transform: translateY(14px); }
        to { opacity: 1; transform: none; }
      }

      @keyframes quiz-card-in {
        from { opacity: 0; transform: translateY(22px) scale(0.97); filter: blur(4px); }
        to { opacity: 1; transform: none; filter: none; }
      }

      @keyframes quiz-row-in {
        from { opacity: 0; transform: translateX(12px); }
        to { opacity: 1; transform: none; }
      }

      @keyframes quiz-mark-pop {
        from { transform: scale(0.4) rotate(-12deg); opacity: 0; }
        to { transform: none; opacity: 1; }
      }

      @keyframes quiz-orb {
        0%, 100% { transform: translateY(0) scale(1); opacity: 0.55; }
        50% { transform: translateY(-12px) scale(1.08); opacity: 0.85; }
      }

      @keyframes quiz-sheen {
        to { transform: translateX(120%); }
      }

      @keyframes quiz-bar-shine {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }

      @keyframes quiz-pulse {
        0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55); }
        70% { box-shadow: 0 0 0 10px rgba(52, 211, 153, 0); }
        100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
      }

      @keyframes quiz-pulse-draw {
        to { stroke-dashoffset: 0; }
      }

      @keyframes quiz-pulse-fill {
        from { transform: scaleX(0); }
        to { transform: scaleX(1); }
      }

      @media (prefers-reduced-motion: reduce) {
        .quiz-shell,
        .quiz-rail,
        .quiz-rail-brand-copy,
        .quiz-rail-link-label,
        .quiz-rail-badge {
          transition: none !important;
        }
        .quiz-rail,
        .quiz-main,
        .quiz-card,
        .quiz-list-row,
        .quiz-rail-mark,
        .quiz-live-dot,
        .quiz-progress span[data-on="true"]::after,
        .quiz-arena,
        .quiz-arena-stage-icon,
        .quiz-arena-meter span,
        .quiz-soft-card,
        .quiz-pulse-wave-line,
        .quiz-pulse-lane-fill,
        .quiz-pulse-lanes li,
        .quiz-bank-row,
        .quiz-bank-mini-options li,
        .quiz-bank-mini-fill {
          animation: none !important;
        }
        .quiz-card:hover,
        .quiz-soft-card:hover,
        .quiz-rail-link:hover,
        .quiz-chip:hover,
        .quiz-cta:hover,
        .quiz-arena-btn:hover,
        .quiz-activity-cta:hover {
          transform: none !important;
        }
      }

      /* Dark mode — match protected shell surfaces */
      .dark .quiz-workspace {
        --quiz-ink: #e8eef8;
        --quiz-brand: #3d6ec4;
        --quiz-brand-deep: #2f5aa8;
        --quiz-on-brand: #ffffff;
        --quiz-muted: #9aa8bc;
        --quiz-line: rgba(255, 255, 255, 0.1);
        --quiz-soft: rgba(255, 255, 255, 0.06);
        --quiz-glow: rgba(61, 110, 196, 0.42);
        --quiz-accent: var(--quiz-brand);
        --quiz-card: #151b28;
        --quiz-surface: #1a2232;
        --quiz-surface-2: #202a3c;
        --quiz-rail-0: #151b28;
        --quiz-rail-1: #121826;
        --quiz-rail-2: #0e1420;
        --quiz-shadow: rgba(0, 0, 0, 0.45);
        --quiz-on-gold: #0b1220;
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .quiz-rail {
        border-color: rgba(255, 255, 255, 0.08);
      }

      .dark .quiz-workspace .quiz-rail::before {
        background:
          radial-gradient(circle at 50% 30%, color-mix(in oklab, var(--quiz-brand) 28%, transparent), transparent 55%),
          radial-gradient(circle at 18% 82%, color-mix(in oklab, var(--quiz-gold) 14%, transparent), transparent 42%);
      }

      .dark .quiz-workspace .quiz-rail-toggle {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 255, 255, 0.1);
        color: var(--quiz-muted);
      }

      .dark .quiz-workspace .quiz-rail-toggle:hover {
        color: var(--quiz-ink);
        border-color: rgba(255, 255, 255, 0.18);
      }

      .dark .quiz-workspace .quiz-arena-btn {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 255, 255, 0.1);
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .quiz-arena-meter {
        background: rgba(255, 255, 255, 0.08);
        box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
      }

      .dark .quiz-workspace .quiz-arena-meter span {
        background: linear-gradient(
          90deg,
          var(--quiz-brand),
          color-mix(in oklab, var(--quiz-brand) 55%, var(--quiz-gold))
        );
      }

      .dark .quiz-workspace .quiz-arena-stage-icon {
        color: var(--quiz-ink);
        box-shadow:
          0 0 0 10px color-mix(in oklab, var(--quiz-gold) 22%, transparent),
          0 0 0 18px color-mix(in oklab, var(--quiz-gold) 10%, transparent);
      }

      .dark .quiz-workspace .quiz-header h1,
      .dark .quiz-workspace .quiz-hero-title,
      .dark .quiz-workspace .quiz-kpi-value,
      .dark .quiz-workspace .quiz-pulse-hero-value,
      .dark .quiz-workspace .quiz-bank-stat strong,
      .dark .quiz-workspace .quiz-pulse-lane-meta strong {
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .quiz-header p,
      .dark .quiz-workspace .quiz-hero-sub,
      .dark .quiz-workspace .quiz-hero-eyebrow,
      .dark .quiz-workspace .quiz-pulse-hero-label,
      .dark .quiz-workspace .quiz-bank-tile-sub,
      .dark .quiz-workspace .quiz-bank-meta,
      .dark .quiz-workspace .quiz-bank-empty {
        color: var(--quiz-muted);
      }

      .dark .quiz-workspace .quiz-hero-title span {
        color: color-mix(in oklab, var(--quiz-ink) 62%, #94a3b8);
      }

      .dark .quiz-workspace .quiz-ring-track {
        stroke: rgba(255, 255, 255, 0.1);
      }

      .dark .quiz-workspace .quiz-ring-progress {
        stroke: var(--quiz-brand);
      }

      .dark .quiz-workspace .quiz-ring-center strong {
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .quiz-dot-grid span {
        background: rgba(255, 255, 255, 0.12);
      }

      .dark .quiz-workspace .quiz-dot-grid span[data-on="true"] {
        background: var(--quiz-brand);
        box-shadow: 0 0 0 2px color-mix(in oklab, var(--quiz-gold) 35%, transparent);
      }

      .dark .quiz-workspace .quiz-pulse-lane-track,
      .dark .quiz-workspace .quiz-bank-mini-track {
        background: rgba(255, 255, 255, 0.08);
      }

      .dark .quiz-workspace .quiz-pulse-people-head p,
      .dark .quiz-workspace .quiz-pulse-people-empty {
        color: var(--quiz-muted);
      }

      .dark .quiz-workspace .quiz-pulse-people-head button,
      .dark .quiz-workspace .quiz-pulse-popup-meta dd {
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .quiz-pulse-avatar {
        box-shadow: 0 0 0 2px var(--quiz-card);
      }

      .dark .quiz-workspace .quiz-pulse-avatar-more {
        background: var(--quiz-surface);
        border-color: rgba(255, 255, 255, 0.12);
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .quiz-pulse-wave-track {
        stroke: rgba(255, 255, 255, 0.12);
      }

      .dark .quiz-workspace .quiz-pulse-wave-line {
        stroke: var(--quiz-brand);
      }

      .dark .quiz-workspace .quiz-bank-deck span {
        background: var(--quiz-surface-2);
        border-color: rgba(255, 255, 255, 0.08);
      }

      .dark .quiz-workspace .quiz-bank-deck span:nth-child(2) {
        background: color-mix(in oklab, var(--quiz-brand) 18%, var(--quiz-surface));
      }

      .dark .quiz-workspace .quiz-bank-mini-key,
      .dark .quiz-workspace .quiz-bank-stat-icon,
      .dark .quiz-workspace .quiz-bank-icon-btn {
        background: var(--quiz-surface);
        border-color: rgba(255, 255, 255, 0.1);
        color: var(--quiz-muted);
      }

      .dark .quiz-workspace .quiz-bank-icon-btn:hover {
        color: var(--quiz-ink);
        border-color: rgba(255, 255, 255, 0.18);
      }

      .dark .quiz-workspace .quiz-bank-stat-split {
        background: rgba(255, 255, 255, 0.12);
      }

      .dark .quiz-workspace .quiz-bank-diff--easy {
        background: rgba(16, 185, 129, 0.16);
        color: #6ee7b7;
      }

      .dark .quiz-workspace .quiz-bank-diff--medium {
        background: rgba(61, 110, 196, 0.2);
        color: #93c5fd;
      }

      .dark .quiz-workspace .quiz-bank-diff--hard {
        background: color-mix(in oklab, var(--quiz-gold) 22%, transparent);
        color: #fbbf24;
      }

      .dark .quiz-workspace .quiz-search input,
      .dark .quiz-workspace .quiz-bank-input,
      .dark .quiz-workspace .quiz-bank-textarea,
      .dark .quiz-workspace .quiz-bank-select {
        color: var(--quiz-ink);
        background: var(--quiz-surface);
      }

      .dark .quiz-workspace .quiz-search input::placeholder,
      .dark .quiz-workspace .quiz-bank-input::placeholder,
      .dark .quiz-workspace .quiz-bank-textarea::placeholder {
        color: color-mix(in oklab, var(--quiz-muted) 80%, transparent);
      }

      .dark .quiz-workspace .quiz-list-row {
        border-color: rgba(255, 255, 255, 0.06);
      }

      .dark .quiz-workspace .quiz-activity-cta,
      .dark .quiz-workspace .quiz-pill {
        background: var(--quiz-surface);
        border-color: rgba(255, 255, 255, 0.1);
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .quiz-pill-gold {
        background: color-mix(in oklab, var(--quiz-gold) 22%, transparent);
        color: #fbbf24;
      }

      /* Tailwind helpers used inside quiz panels */
      .dark .quiz-workspace .text-slate-900,
      .dark .quiz-workspace .text-slate-800 {
        color: var(--quiz-ink) !important;
      }

      .dark .quiz-workspace .text-slate-500,
      .dark .quiz-workspace .text-slate-400,
      .dark .quiz-workspace .text-slate-300 {
        color: var(--quiz-muted) !important;
      }

      .dark .quiz-workspace .divide-slate-100 > :not([hidden]) ~ :not([hidden]) {
        border-color: rgba(255, 255, 255, 0.08);
      }

      .dark .quiz-workspace .border-slate-200 {
        border-color: rgba(255, 255, 255, 0.12) !important;
      }

      .dark .quiz-workspace .bg-white {
        background-color: var(--quiz-card) !important;
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .bg-slate-900 {
        background-color: #0b1220 !important;
      }

      .dark .quiz-workspace input,
      .dark .quiz-workspace textarea,
      .dark .quiz-workspace select {
        color: var(--quiz-ink);
      }

      .dark .quiz-workspace .quiz-mobile-tabs .quiz-chip {
        background: var(--quiz-surface);
        border-color: rgba(255, 255, 255, 0.1);
      }
    `}</style>
  );
}
