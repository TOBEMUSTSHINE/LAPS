export default function StudentQuizStyles() {
  return (
    <style>{`
      .sq-shell {
        --sq-brand: #012360;
        --sq-ink: #012360;
        --sq-text: #1e293b;
        --sq-muted: #8b97ab;
        --sq-line: #e8ecf2;
        --sq-soft: #f4f6fa;
        --sq-card: #ffffff;
        --sq-blue: #2f6fed;
        --sq-gold: #E8A317;
        --sq-ash: #e4e7ec;
        --sq-ash-deep: #d5dae3;
        --sq-ok: #16a34a;
        --sq-live: #c9850a;
        --sq-radius: 1.125rem;
        --sq-gap: 0.85rem;
        --sq-shadow: 0 8px 24px -16px rgba(15, 23, 42, 0.22);
        color: var(--sq-text);
        isolation: isolate;
      }

      .dark .sq-shell {
        --sq-brand: #3d6ec4;
        --sq-ink: #e8eef8;
        --sq-text: #e8eef8;
        --sq-muted: #9aa8bc;
        --sq-line: rgba(255, 255, 255, 0.1);
        --sq-soft: rgba(255, 255, 255, 0.06);
        --sq-card: #151b28;
        --sq-blue: #5b8def;
        --sq-ash: #1c2433;
        --sq-ash-deep: #141a26;
        --sq-ok: #4ade80;
        --sq-live: #f0b429;
        --sq-shadow: 0 14px 32px -18px rgba(0, 0, 0, 0.55);
        color: var(--sq-text);
      }

      .sq-shell.dash-page {
        gap: var(--sq-gap) !important;
      }

      /* Dense mosaic — every cell is a filled tile; stretch kills rail voids */
      .sq-bento {
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: var(--sq-gap);
        align-items: stretch;
      }

      .sq-s-12 { grid-column: 1 / -1; }
      .sq-s-8,
      .sq-s-7,
      .sq-s-6,
      .sq-s-5,
      .sq-s-4,
      .sq-s-3 { grid-column: 1 / -1; }

      @media (min-width: 720px) {
        .sq-s-6 { grid-column: span 6; }
        .sq-s-5 { grid-column: span 7; }
        .sq-s-3 { grid-column: span 5; }
      }

      @media (min-width: 980px) {
        .sq-s-8 { grid-column: span 8; }
        .sq-s-7 { grid-column: span 7; }
        .sq-s-5 { grid-column: span 5; }
        .sq-s-4 { grid-column: span 4; }
        .sq-s-3 { grid-column: span 3; }
      }

      .sq-tile {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 100%;
        height: 100%;
        padding: 1.05rem 1.15rem;
        background: var(--sq-card);
        border: 1px solid var(--sq-line);
        border-radius: var(--sq-radius);
        box-shadow: var(--sq-shadow);
        animation: sq-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        animation-delay: var(--sq-delay, 0ms);
        transition: box-shadow 0.25s ease, transform 0.25s ease;
      }

      .sq-tile--fit {
        height: auto;
        min-height: 0;
        align-self: start;
      }

      .sq-tile:hover {
        box-shadow: 0 12px 28px -16px rgba(1, 35, 96, 0.18);
      }

      .sq-tile--ink {
        background: var(--sq-brand);
        border-color: transparent;
        color: #fff;
        box-shadow: 0 14px 32px -18px rgba(1, 35, 96, 0.5);
      }

      .sq-tile--ink:hover {
        box-shadow: 0 16px 36px -16px rgba(1, 35, 96, 0.55);
      }

      .sq-tile--ash {
        position: relative;
        overflow: hidden;
        color: var(--sq-ink);
        border-color: rgba(255, 255, 255, 0.82);
        background:
          linear-gradient(125deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0) 40%),
          linear-gradient(165deg, #f4f6fa 0%, var(--sq-ash) 48%, var(--sq-ash-deep) 100%);
        box-shadow:
          0 16px 34px -18px rgba(1, 35, 96, 0.22),
          inset 0 1px 0 rgba(255, 255, 255, 0.94),
          inset 0 -1px 0 rgba(1, 35, 96, 0.06);
      }

      .sq-tile--ash::after {
        content: "";
        position: absolute;
        top: -20%;
        left: -10%;
        width: 55%;
        height: 55%;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(255, 255, 255, 0.58), transparent 68%);
        pointer-events: none;
        z-index: 0;
      }

      .sq-tile--ash > * {
        position: relative;
        z-index: 1;
      }

      .sq-tile--ash:hover {
        box-shadow:
          0 18px 38px -16px rgba(1, 35, 96, 0.26),
          inset 0 1px 0 rgba(255, 255, 255, 0.96),
          inset 0 -1px 0 rgba(1, 35, 96, 0.07);
      }

      .sq-tile--danger {
        background: #dc2626;
        border-color: transparent;
        color: #fff;
      }

      .sq-comp-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.45rem 0.75rem;
        margin-bottom: 0.15rem;
      }

      .sq-comp {
        padding: 0.85rem 0.95rem 0.9rem;
        gap: 0.35rem;
      }

      .sq-comp .sq-kicker {
        margin-top: 0.15rem;
      }

      .sq-comp .sq-title {
        margin: 0.2rem 0 0;
        font-size: clamp(1.05rem, 1.7vw, 1.28rem);
      }

      .sq-comp .sq-copy {
        margin: 0.25rem 0 0;
        font-size: 0.78rem;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .sq-comp-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.55rem 0.75rem;
        margin-top: 0.65rem;
      }

      .sq-comp .sq-cta {
        padding: 0.42rem 0.8rem;
        font-size: 0.74rem;
      }

      .sq-comp-reasons {
        margin: 0.55rem 0 0;
        padding-left: 1.1rem;
        list-style: disc;
        font-size: 0.74rem;
        color: var(--sq-muted);
      }

      .sq-warn {
        display: flex;
        align-items: flex-start;
        gap: 0.5rem;
        margin-top: 0.7rem;
        padding: 0.55rem 0.7rem;
        border-radius: 0.8rem;
        background: rgba(220, 38, 38, 0.1);
        border: 1px solid rgba(220, 38, 38, 0.22);
        color: #991b1b;
      }

      .sq-warn p {
        margin: 0;
        font-size: 0.72rem;
        font-weight: 600;
        line-height: 1.4;
      }

      .sq-warn strong {
        font-weight: 750;
      }

      .sq-tile-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 0.95rem;
        flex-shrink: 0;
      }

      .sq-tile-head h2 {
        margin: 0.15rem 0 0;
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: var(--sq-ink);
      }

      .sq-tile--ink .sq-tile-head h2 {
        color: #fff;
      }

      .sq-tile-body {
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
        flex: 1;
        min-height: 0;
      }

      .sq-kicker {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        margin: 0;
        font-size: 0.62rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--sq-muted);
      }

      .sq-tile--ink .sq-kicker,
      .sq-tile--danger .sq-kicker {
        color: rgba(255, 255, 255, 0.65);
      }

      .sq-title {
        margin: 0.35rem 0 0;
        font-size: clamp(1.2rem, 2vw, 1.5rem);
        font-weight: 750;
        letter-spacing: -0.03em;
        line-height: 1.2;
        color: var(--sq-ink);
      }

      .sq-tile--ink .sq-title {
        color: #fff;
      }

      .sq-copy {
        margin: 0.4rem 0 0;
        font-size: 0.84rem;
        line-height: 1.5;
        color: var(--sq-muted);
        max-width: 46ch;
      }

      .sq-tile--ink .sq-copy {
        color: rgba(255, 255, 255, 0.7);
      }

      /* Hero copy + cohort stage as separate cards */
      .sq-hero-copy {
        display: flex;
        flex-direction: column;
        justify-content: center;
      }

      .sq-hero-stage {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.85rem;
        min-height: 100%;
        background: linear-gradient(165deg, var(--sq-ash) 0%, var(--sq-ash-deep) 100%);
        overflow: hidden;
      }

      .sq-face-field {
        position: relative;
        z-index: 1;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 0.55rem;
        width: 100%;
        max-width: 17rem;
      }

      .sq-face {
        position: relative;
        display: grid;
        place-items: center;
        width: 2.85rem;
        height: 2.85rem;
        flex: 0 0 auto;
        border-radius: 999px;
        overflow: hidden;
        background: #c8ced8;
        color: var(--sq-ink);
        font-size: 0.72rem;
        font-weight: 750;
        border: 2.5px solid rgba(255, 255, 255, 0.95);
        box-shadow: 0 8px 18px -10px rgba(15, 23, 42, 0.4);
        animation: sq-float 4.8s ease-in-out infinite;
        animation-delay: var(--sq-face-delay, 0ms);
        transition: transform 0.25s ease, box-shadow 0.25s ease;
      }

      .sq-face:nth-child(3n) { width: 3.15rem; height: 3.15rem; }
      .sq-face:nth-child(5n) { width: 2.55rem; height: 2.55rem; }

      .sq-face:hover {
        transform: translateY(-3px) scale(1.05);
        box-shadow: 0 12px 24px -10px rgba(1, 35, 96, 0.35);
        z-index: 3;
      }

      .sq-face img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .sq-face--lead {
        box-shadow:
          0 0 0 2px var(--sq-ink),
          0 8px 18px -10px rgba(15, 23, 42, 0.4);
      }

      .sq-face-count {
        position: relative;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        border-radius: 999px;
        padding: 0.35rem 0.75rem;
        background: rgba(1, 35, 96, 0.9);
        color: #fff;
        font-size: 0.68rem;
        font-weight: 700;
      }

      .sq-face-count i {
        width: 0.4rem;
        height: 0.4rem;
        border-radius: 999px;
        background: var(--sq-gold);
        box-shadow: 0 0 0 0 rgba(232, 163, 23, 0.55);
        animation: sq-ping 1.8s ease-out infinite;
      }

      /* Glass metric cards — separate, frosted, soft navy glow, tilted stack */
      .sq-metrics {
        display: flex;
        flex-direction: column;
        gap: 1.15rem;
        min-height: 100%;
        height: 100%;
        padding: 0.55rem 0.35rem 0.85rem;
        background: transparent;
        border: 0;
        box-shadow: none;
        perspective: 900px;
      }

      @media (min-width: 720px) and (max-width: 979px) {
        .sq-metrics {
          flex-direction: row;
          align-items: stretch;
          gap: 1rem;
          padding: 0.65rem 0.45rem;
        }
      }

      .sq-metric {
        --sq-tilt: -3.5deg;
        --sq-nudge-x: -0.2rem;
        --sq-nudge-y: 0;
        position: relative;
        display: flex;
        flex: 1;
        flex-direction: column;
        justify-content: space-between;
        gap: 1rem;
        min-height: 9.5rem;
        padding: 1.15rem 1.2rem 1.1rem;
        border-radius: 1.55rem;
        color: var(--sq-ink);
        isolation: isolate;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.72);
        background:
          linear-gradient(155deg, rgba(255, 255, 255, 0.72) 0%, rgba(230, 238, 250, 0.58) 100%);
        backdrop-filter: blur(18px) saturate(1.35);
        -webkit-backdrop-filter: blur(18px) saturate(1.35);
        box-shadow:
          0 18px 40px -22px rgba(1, 35, 96, 0.35),
          0 0 0 1px rgba(1, 35, 96, 0.04) inset;
        transform:
          translate3d(var(--sq-nudge-x), var(--sq-nudge-y), 0)
          rotate(var(--sq-tilt));
        transform-origin: center center;
        animation: sq-metric-tilt-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        animation-delay: var(--sq-delay, 0ms);
        transition: transform 0.3s ease, box-shadow 0.3s ease;
        will-change: transform;
      }

      .sq-metric::before {
        content: "";
        position: absolute;
        inset: -35% auto auto -20%;
        width: 70%;
        height: 70%;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(90, 140, 220, 0.22), transparent 68%);
        pointer-events: none;
        z-index: 0;
      }

      .sq-metric:hover {
        transform:
          translate3d(var(--sq-nudge-x), calc(var(--sq-nudge-y) - 0.2rem), 0)
          rotate(calc(var(--sq-tilt) * 0.35))
          scale(1.015);
        box-shadow:
          0 22px 48px -20px rgba(1, 35, 96, 0.4),
          0 0 0 1px rgba(1, 35, 96, 0.05) inset;
        z-index: 2;
      }

      .sq-metric--ink {
        --sq-tilt: 4deg;
        --sq-nudge-x: 0.55rem;
        --sq-nudge-y: -0.15rem;
        z-index: 1;
        color: #fff;
        border-color: rgba(255, 255, 255, 0.18);
        background:
          linear-gradient(155deg, rgba(26, 74, 156, 0.92) 0%, rgba(1, 35, 96, 0.96) 52%, rgba(0, 18, 48, 0.98) 100%);
        box-shadow:
          0 20px 44px -20px rgba(1, 35, 96, 0.55),
          0 0 0 1px rgba(255, 255, 255, 0.08) inset;
        animation-delay: calc(var(--sq-delay, 0ms) + 70ms);
      }

      .sq-metric--ink::before {
        inset: auto -25% -40% auto;
        background: radial-gradient(circle, rgba(120, 170, 255, 0.28), transparent 70%);
      }

      .sq-metric--ink:hover {
        box-shadow:
          0 24px 52px -18px rgba(1, 35, 96, 0.6),
          0 0 0 1px rgba(255, 255, 255, 0.1) inset;
      }

      @media (min-width: 720px) and (max-width: 979px) {
        .sq-metric {
          --sq-tilt: -2.75deg;
          --sq-nudge-x: 0;
        }
        .sq-metric--ink {
          --sq-tilt: 3deg;
          --sq-nudge-x: 0.2rem;
          --sq-nudge-y: 0.35rem;
        }
      }

      @keyframes sq-metric-tilt-in {
        from {
          opacity: 0;
          transform:
            translate3d(var(--sq-nudge-x), calc(var(--sq-nudge-y) + 0.75rem), 0)
            rotate(calc(var(--sq-tilt) * 1.6))
            scale(0.96);
        }
        to {
          opacity: 1;
          transform:
            translate3d(var(--sq-nudge-x), var(--sq-nudge-y), 0)
            rotate(var(--sq-tilt));
        }
      }

      .sq-metric-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.75rem;
        position: relative;
        z-index: 1;
      }

      .sq-metric-eyebrow {
        margin: 0;
        font-size: 0.68rem;
        font-weight: 650;
        letter-spacing: 0.02em;
        color: rgba(1, 35, 96, 0.55);
      }

      .sq-metric--ink .sq-metric-eyebrow {
        color: rgba(255, 255, 255, 0.62);
      }

      .sq-metric-orb {
        display: grid;
        place-items: center;
        width: 2rem;
        height: 2rem;
        flex-shrink: 0;
        border-radius: 999px;
        color: var(--sq-ink);
        background: rgba(255, 255, 255, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.75);
        box-shadow: 0 8px 18px -12px rgba(1, 35, 96, 0.35);
        transition: transform 0.25s ease, background 0.25s ease;
      }

      .sq-metric--ink .sq-metric-orb {
        color: #fff;
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.22);
      }

      .sq-metric:hover .sq-metric-orb {
        transform: translate(1px, -1px);
      }

      .sq-metric-copy {
        position: relative;
        z-index: 1;
        flex: 1;
      }

      .sq-metric strong {
        display: block;
        font-size: clamp(1.7rem, 2.6vw, 2.05rem);
        font-weight: 780;
        letter-spacing: -0.05em;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .sq-metric-copy > span {
        display: block;
        margin-top: 0.45rem;
        max-width: 16ch;
        font-size: 0.78rem;
        font-weight: 600;
        line-height: 1.35;
        letter-spacing: -0.01em;
        color: rgba(1, 35, 96, 0.62);
      }

      .sq-metric--ink .sq-metric-copy > span {
        color: rgba(255, 255, 255, 0.72);
      }

      .sq-metric-pill {
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        align-self: flex-start;
        margin-top: auto;
        padding: 0.42rem 0.85rem;
        border-radius: 999px;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.01em;
        color: var(--sq-ink);
        background: rgba(255, 255, 255, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.8);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        transition: background 0.2s ease, transform 0.2s ease;
      }

      .sq-metric--ink .sq-metric-pill {
        color: #fff;
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.2);
      }

      .sq-metric:hover .sq-metric-pill {
        transform: translateY(-1px);
        background: rgba(255, 255, 255, 0.72);
      }

      .sq-metric--ink:hover .sq-metric-pill {
        background: rgba(255, 255, 255, 0.18);
      }

      /* Stage schedule — calm academic progression list */
      .sq-schedule {
        list-style: none;
        margin: 0;
        padding: 0.15rem 0;
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
        flex: 1;
        min-height: 0;
      }

      .sq-schedule-item {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        gap: 0.75rem;
        padding: 0.72rem 0.85rem;
        border-radius: 0.95rem;
        border: 1px solid var(--sq-line);
        background: #fff;
        transition: border-color 0.2s ease, background 0.2s ease;
      }

      .sq-schedule-item.is-open {
        border-color: rgba(1, 35, 96, 0.18);
        background: linear-gradient(180deg, #f7f9fc 0%, #eef3fa 100%);
      }

      .sq-schedule-item.is-done {
        opacity: 0.72;
      }

      .sq-schedule-index {
        display: grid;
        place-items: center;
        width: 2rem;
        height: 2rem;
        border-radius: 0.65rem;
        font-size: 0.68rem;
        font-weight: 750;
        letter-spacing: 0.02em;
        color: var(--sq-ink);
        background: rgba(1, 35, 96, 0.06);
      }

      .sq-schedule-item.is-open .sq-schedule-index {
        color: #fff;
        background: var(--sq-brand);
      }

      .sq-schedule-copy {
        min-width: 0;
      }

      .sq-schedule-copy strong {
        display: block;
        font-size: 0.84rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: var(--sq-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .sq-schedule-copy span {
        display: block;
        margin-top: 0.15rem;
        font-size: 0.68rem;
        font-weight: 600;
        color: var(--sq-muted);
        text-transform: capitalize;
      }

      .sq-schedule-tag {
        flex-shrink: 0;
        border-radius: 999px;
        padding: 0.22rem 0.55rem;
        font-size: 0.62rem;
        font-weight: 700;
        letter-spacing: 0.01em;
        text-transform: capitalize;
        color: var(--sq-muted);
        background: rgba(1, 35, 96, 0.05);
        border: 1px solid transparent;
      }

      .sq-schedule-tag.is-open {
        color: var(--sq-ink);
        background: rgba(1, 35, 96, 0.08);
      }

      .sq-schedule-tag.is-done {
        color: #3d7a52;
        background: rgba(61, 122, 82, 0.1);
      }

      /* Competition faces strip */
      .sq-comp-faces {
        display: flex;
        align-items: center;
        margin-top: 0;
      }

      .sq-comp-faces .sq-face {
        width: 1.85rem;
        height: 1.85rem;
        margin-left: -0.4rem;
        animation: none;
      }

      .sq-comp .sq-comp-faces .sq-face {
        width: 1.7rem;
        height: 1.7rem;
        font-size: 0.62rem;
      }

      .sq-comp-faces .sq-face:first-child {
        margin-left: 0;
      }

      .sq-appeal {
        margin-top: 0.85rem;
        padding: 0.9rem 1rem;
        border-radius: 1rem;
        background: rgba(255, 255, 255, 0.45);
        border: 1px solid rgba(255, 255, 255, 0.7);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
      }

      .sq-tile--ink .sq-appeal {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: none;
      }

      .sq-appeal textarea {
        width: 100%;
        min-height: 4.5rem;
        margin-top: 0.55rem;
        border-radius: 0.85rem;
        border: 1px solid rgba(1, 35, 96, 0.12);
        background: rgba(255, 255, 255, 0.72);
        color: var(--sq-ink);
        padding: 0.7rem 0.8rem;
        font-size: 0.82rem;
        resize: vertical;
      }

      .sq-appeal textarea::placeholder {
        color: rgba(1, 35, 96, 0.4);
      }

      .sq-tile--ink .sq-appeal textarea {
        border-color: rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
      }

      .sq-tile--ink .sq-appeal textarea::placeholder {
        color: rgba(255, 255, 255, 0.45);
      }

      /* Path map — navy / blue / soft only */
      .sq-map {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 0.45rem;
        flex: 1;
      }

      .sq-map-cell {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        gap: 0.15rem;
        min-height: 4.1rem;
        padding: 0.75rem 0.8rem;
        border-radius: 0.9rem;
        color: #fff;
        transition: transform 0.2s ease;
      }

      .sq-map-cell:hover {
        transform: translateY(-1px);
      }

      .sq-map-cell strong {
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: -0.02em;
      }

      .sq-map-cell span {
        font-size: 0.65rem;
        opacity: 0.78;
      }

      .sq-map-cell--ink { background: var(--sq-brand); grid-column: span 3; }
      .sq-map-cell--blue { background: var(--sq-blue); grid-column: span 3; }
      .sq-map-cell--soft {
        background: #e8eef8;
        color: var(--sq-ink);
        grid-column: span 2;
      }

      @media (max-width: 519px) {
        .sq-map-cell--ink,
        .sq-map-cell--blue,
        .sq-map-cell--soft {
          grid-column: 1 / -1;
        }
      }

      /* Tables */
      .sq-table-wrap {
        flex: 1;
        min-height: 0;
        overflow: auto;
      }

      .sq-table {
        width: 100%;
        border-collapse: collapse;
      }

      .sq-table thead th {
        padding: 0 0.4rem 0.65rem;
        font-size: 0.62rem;
        font-weight: 700;
        letter-spacing: 0.07em;
        text-transform: uppercase;
        color: var(--sq-muted);
        text-align: left;
        border: 0;
        white-space: nowrap;
      }

      .sq-table td {
        padding: 0.72rem 0.4rem;
        border-top: 1px solid var(--sq-line);
        vertical-align: middle;
        font-size: 0.82rem;
      }

      .sq-table tbody tr {
        transition: background 0.15s ease;
      }

      .sq-table tbody tr:hover {
        background: var(--sq-soft);
      }

      .sq-table a {
        color: inherit;
        text-decoration: none;
      }

      .sq-person {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        min-width: 0;
      }

      .sq-avatar {
        display: grid;
        place-items: center;
        width: 2.15rem;
        height: 2.15rem;
        flex-shrink: 0;
        border-radius: 999px;
        background: #e8eef8;
        color: var(--sq-ink);
      }

      .sq-person-copy {
        min-width: 0;
      }

      .sq-person-copy strong {
        display: block;
        font-size: 0.84rem;
        font-weight: 700;
        color: var(--sq-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .sq-person-copy span {
        display: block;
        font-size: 0.68rem;
        color: var(--sq-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .sq-progress {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        min-width: 4.5rem;
      }

      .sq-progress-track {
        flex: 1;
        height: 0.32rem;
        border-radius: 999px;
        background: #e8eef8;
        overflow: hidden;
      }

      .sq-progress-fill {
        height: 100%;
        border-radius: inherit;
        background: var(--sq-blue);
        transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .sq-progress-fill--ok { background: var(--sq-ok); }
      .sq-progress-fill--ink { background: var(--sq-brand); }

      .sq-progress em {
        font-style: normal;
        font-size: 0.68rem;
        font-weight: 700;
        color: var(--sq-muted);
        font-variant-numeric: tabular-nums;
        min-width: 2.1rem;
        text-align: right;
      }

      .sq-badge {
        display: inline-flex;
        align-items: center;
        border-radius: 999px;
        padding: 0.2rem 0.55rem;
        font-size: 0.62rem;
        font-weight: 700;
        background: #eef2f8;
        color: var(--sq-ink);
        white-space: nowrap;
      }

      .sq-badge--ok {
        background: color-mix(in oklab, var(--sq-ok) 14%, white);
        color: #166534;
      }

      .sq-badge--live {
        background: color-mix(in oklab, var(--sq-live) 18%, white);
        color: #8a5a00;
      }

      .sq-badge--blue {
        background: color-mix(in oklab, var(--sq-blue) 14%, white);
        color: #1d4ed8;
      }

      .sq-badge--mute {
        background: var(--sq-soft);
        color: #64748b;
      }

      .sq-tile--ink .sq-badge {
        background: rgba(255, 255, 255, 0.14);
        color: #fff;
      }

      .sq-cta {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        border-radius: 999px;
        border: 0;
        padding: 0.55rem 0.95rem;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
        text-decoration: none;
        transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
      }

      .sq-cta:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .sq-cta--ink {
        background: var(--sq-brand);
        color: #fff;
      }

      .sq-cta--blue {
        background: var(--sq-blue);
        color: #fff;
      }

      .sq-cta--outline {
        background: #fff;
        color: var(--sq-ink);
        border: 1px solid var(--sq-line);
      }

      .sq-cta--ghost {
        background: rgba(255, 255, 255, 0.12);
        color: #fff;
        border: 1px solid rgba(255, 255, 255, 0.18);
      }

      .sq-cta--soft {
        background: rgba(255, 255, 255, 0.55);
        color: var(--sq-ink);
        border: 1px solid rgba(255, 255, 255, 0.85);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
      }

      .sq-cta--ink:hover:not(:disabled),
      .sq-cta--blue:hover:not(:disabled) {
        transform: translateY(-1px);
      }

      .sq-back {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        border-radius: 999px;
        padding: 0.5rem 1rem 0.5rem 0.5rem;
        background: var(--sq-card);
        color: var(--sq-ink);
        font-size: 0.82rem;
        font-weight: 700;
        text-decoration: none;
        border: 1px solid var(--sq-line);
        box-shadow: var(--sq-shadow);
        transition: transform 0.2s ease;
      }

      .sq-back--inset {
        background: rgba(255, 255, 255, 0.58);
        border-color: rgba(255, 255, 255, 0.85);
        box-shadow:
          0 8px 18px -14px rgba(1, 35, 96, 0.28),
          inset 0 1px 0 rgba(255, 255, 255, 0.95);
      }

      .sq-back:hover {
        transform: translateY(-1px);
      }

      .sq-back-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.65rem;
        height: 1.65rem;
        border-radius: 999px;
        background: var(--sq-brand);
        color: #fff;
      }

      .sq-stage-grid {
        display: grid;
        gap: 0.65rem;
        grid-template-columns: 1fr;
      }

      @media (min-width: 640px) {
        .sq-stage-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (min-width: 1100px) {
        .sq-stage-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }

      .sq-stage-card {
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
        padding: 0.95rem 1rem;
        border-radius: 1rem;
        background: var(--sq-soft);
        border: 1px solid transparent;
        transition: transform 0.2s ease, background 0.2s ease;
      }

      .sq-stage-card:hover {
        transform: translateY(-1px);
        background: #eef2f8;
      }

      .sq-stage-card--live {
        background: var(--sq-brand);
        color: #fff;
      }

      .sq-stage-card--live:hover {
        background: color-mix(in oklab, var(--sq-brand) 88%, black);
      }

      .sq-stage-card h3 {
        margin: 0;
        font-size: 0.92rem;
        font-weight: 700;
        color: var(--sq-ink);
      }

      .sq-stage-card--live h3 { color: #fff; }

      .sq-stage-card p {
        margin: 0;
        font-size: 0.76rem;
        line-height: 1.4;
        color: var(--sq-muted);
      }

      .sq-stage-card--live p { color: rgba(255,255,255,0.7); }

      .sq-stage-card--live .sq-badge {
        background: rgba(255, 255, 255, 0.14);
        color: #fff;
      }

      .sq-stage-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin-top: auto;
        padding-top: 0.25rem;
      }

      .sq-chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
      }

      .sq-empty-fill {
        display: grid;
        place-items: center;
        flex: 1;
        min-height: 7.5rem;
        padding: 1rem;
        border-radius: 0.95rem;
        background: var(--sq-soft);
        color: var(--sq-muted);
        font-size: 0.8rem;
        text-align: center;
      }

      .sq-brief {
        padding: 0.9rem 1rem;
        border-radius: 0.95rem;
        background: var(--sq-soft);
        font-size: 0.84rem;
        line-height: 1.5;
        color: var(--sq-text);
      }

      .sq-lead {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.7rem 0.85rem;
        border-radius: 0.95rem;
        background: var(--sq-soft);
      }

      .sq-row-link {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        width: 100%;
        padding: 0.15rem 0;
        border: 0;
        background: transparent;
        text-align: left;
        cursor: pointer;
        color: inherit;
      }

      @keyframes sq-in {
        from {
          opacity: 0;
          transform: translateY(6px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes sq-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-6px); }
      }

      @keyframes sq-orbit-slow {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }

      @keyframes sq-ping {
        0% { box-shadow: 0 0 0 0 rgba(232, 163, 23, 0.55); }
        70% { box-shadow: 0 0 0 8px rgba(232, 163, 23, 0); }
        100% { box-shadow: 0 0 0 0 rgba(232, 163, 23, 0); }
      }

      @media (prefers-reduced-motion: reduce) {
        .sq-tile,
        .sq-metric,
        .sq-progress-fill,
        .sq-face,
        .sq-face-count i {
          animation: none !important;
          transition: none !important;
        }
        .sq-metric,
        .sq-metric--ink {
          --sq-tilt: 0deg;
          --sq-nudge-x: 0;
          --sq-nudge-y: 0;
          transform: none;
        }
        .sq-metric:hover,
        .sq-metric:hover .sq-metric-orb,
        .sq-metric:hover .sq-metric-pill,
        .sq-cta:hover,
        .sq-map-cell:hover,
        .sq-stage-card:hover,
        .sq-back:hover,
        .sq-face:hover {
          transform: none;
        }
      }

      /* Dark mode — clean navy surfaces, no light leftovers */
      .dark .sq-shell .sq-tile {
        background: var(--sq-card);
        border-color: var(--sq-line);
        box-shadow: var(--sq-shadow);
      }

      .dark .sq-shell .sq-tile:hover {
        box-shadow: 0 16px 34px -18px rgba(0, 0, 0, 0.55);
      }

      .dark .sq-shell .sq-tile--ink {
        background: linear-gradient(155deg, #1a4a9c 0%, #012360 55%, #001633 100%);
        border-color: transparent;
        color: #fff;
        box-shadow: 0 16px 36px -16px rgba(0, 0, 0, 0.55);
      }

      .dark .sq-shell .sq-tile--ash {
        border-color: rgba(255, 255, 255, 0.1);
        background:
          linear-gradient(125deg, rgba(255, 255, 255, 0.08) 0%, transparent 42%),
          linear-gradient(165deg, #222b3c 0%, var(--sq-ash) 48%, var(--sq-ash-deep) 100%);
        box-shadow:
          0 16px 34px -18px rgba(0, 0, 0, 0.5),
          inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }

      .dark .sq-shell .sq-tile--ash::after {
        background: radial-gradient(circle, rgba(91, 141, 239, 0.14), transparent 68%);
      }

      .dark .sq-shell .sq-tile--ash:hover {
        box-shadow:
          0 18px 38px -16px rgba(0, 0, 0, 0.58),
          inset 0 1px 0 rgba(255, 255, 255, 0.1);
      }

      .dark .sq-shell .sq-hero-stage {
        background: linear-gradient(165deg, var(--sq-ash) 0%, var(--sq-ash-deep) 100%);
        border-color: var(--sq-line);
      }

      .dark .sq-shell .sq-face {
        background: #2a3448;
        color: var(--sq-ink);
        border-color: rgba(255, 255, 255, 0.14);
      }

      .dark .sq-shell .sq-face--lead {
        box-shadow:
          0 0 0 2px var(--sq-brand),
          0 8px 18px -10px rgba(0, 0, 0, 0.5);
      }

      .dark .sq-shell .sq-face-count {
        background: rgba(61, 110, 196, 0.95);
      }

      .dark .sq-shell .sq-metric {
        border-color: rgba(255, 255, 255, 0.12);
        background:
          linear-gradient(155deg, rgba(34, 43, 60, 0.92) 0%, rgba(21, 27, 40, 0.88) 100%);
        box-shadow:
          0 18px 40px -22px rgba(0, 0, 0, 0.55),
          inset 0 1px 0 rgba(255, 255, 255, 0.06);
      }

      .dark .sq-shell .sq-metric::before {
        background: radial-gradient(circle, rgba(91, 141, 239, 0.22), transparent 68%);
      }

      .dark .sq-shell .sq-metric:hover {
        box-shadow:
          0 22px 48px -20px rgba(0, 0, 0, 0.6),
          inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }

      .dark .sq-shell .sq-metric--ink {
        border-color: rgba(255, 255, 255, 0.14);
        background:
          linear-gradient(155deg, rgba(26, 74, 156, 0.95) 0%, rgba(1, 35, 96, 0.98) 55%, rgba(0, 18, 48, 1) 100%);
      }

      .dark .sq-shell .sq-metric-eyebrow {
        color: rgba(232, 238, 248, 0.55);
      }

      .dark .sq-shell .sq-metric-copy > span {
        color: rgba(232, 238, 248, 0.62);
      }

      .dark .sq-shell .sq-metric-orb {
        color: var(--sq-ink);
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.14);
      }

      .dark .sq-shell .sq-metric-pill {
        color: var(--sq-ink);
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.14);
      }

      .dark .sq-shell .sq-metric:hover .sq-metric-pill {
        background: rgba(255, 255, 255, 0.12);
      }

      .dark .sq-shell .sq-schedule-item {
        background: rgba(255, 255, 255, 0.04);
        border-color: var(--sq-line);
      }

      .dark .sq-shell .sq-schedule-item.is-open {
        border-color: rgba(91, 141, 239, 0.28);
        background: rgba(61, 110, 196, 0.14);
      }

      .dark .sq-shell .sq-schedule-index {
        background: rgba(255, 255, 255, 0.08);
        color: var(--sq-ink);
      }

      .dark .sq-shell .sq-schedule-tag {
        background: rgba(255, 255, 255, 0.06);
      }

      .dark .sq-shell .sq-schedule-tag.is-open {
        color: #d7e4ff;
        background: rgba(91, 141, 239, 0.18);
      }

      .dark .sq-shell .sq-schedule-tag.is-done {
        color: #86efac;
        background: rgba(74, 222, 128, 0.12);
      }

      .dark .sq-shell .sq-warn {
        background: rgba(248, 113, 113, 0.12);
        border-color: rgba(248, 113, 113, 0.28);
        color: #fecaca;
      }

      .dark .sq-shell .sq-appeal {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 255, 255, 0.1);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
      }

      .dark .sq-shell .sq-appeal textarea {
        border-color: rgba(255, 255, 255, 0.12);
        background: rgba(0, 0, 0, 0.25);
        color: var(--sq-ink);
      }

      .dark .sq-shell .sq-appeal textarea::placeholder {
        color: rgba(232, 238, 248, 0.4);
      }

      .dark .sq-shell .sq-map-cell--soft {
        background: rgba(255, 255, 255, 0.08);
        color: var(--sq-ink);
      }

      .dark .sq-shell .sq-avatar {
        background: rgba(91, 141, 239, 0.18);
        color: #d7e4ff;
      }

      .dark .sq-shell .sq-progress-track {
        background: rgba(255, 255, 255, 0.08);
      }

      .dark .sq-shell .sq-badge {
        background: rgba(255, 255, 255, 0.08);
        color: var(--sq-ink);
      }

      .dark .sq-shell .sq-badge--ok {
        background: rgba(74, 222, 128, 0.14);
        color: #86efac;
      }

      .dark .sq-shell .sq-badge--live {
        background: rgba(240, 180, 41, 0.16);
        color: #f6d277;
      }

      .dark .sq-shell .sq-badge--blue {
        background: rgba(91, 141, 239, 0.18);
        color: #b7d0ff;
      }

      .dark .sq-shell .sq-badge--mute {
        background: rgba(255, 255, 255, 0.06);
        color: var(--sq-muted);
      }

      .dark .sq-shell .sq-cta--outline {
        background: transparent;
        color: var(--sq-ink);
        border-color: var(--sq-line);
      }

      .dark .sq-shell .sq-cta--soft {
        background: rgba(255, 255, 255, 0.1);
        color: var(--sq-ink);
        border-color: rgba(255, 255, 255, 0.14);
        box-shadow: none;
      }

      .dark .sq-shell .sq-back {
        background: var(--sq-card);
        color: var(--sq-ink);
        border-color: var(--sq-line);
      }

      .dark .sq-shell .sq-back--inset {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.12);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
      }

      .dark .sq-shell .sq-stage-card {
        background: var(--sq-soft);
      }

      .dark .sq-shell .sq-stage-card:hover {
        background: rgba(255, 255, 255, 0.09);
      }

      .dark .sq-shell .sq-stage-card--live {
        background: linear-gradient(155deg, #1a4a9c 0%, #012360 100%);
      }

      .dark .sq-shell .sq-stage-card--live:hover {
        background: linear-gradient(155deg, #2156b0 0%, #0a2d6e 100%);
      }
    `}</style>
  );
}
