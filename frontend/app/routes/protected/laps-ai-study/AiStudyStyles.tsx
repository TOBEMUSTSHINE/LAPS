export default function AiStudyStyles() {
  return (
    <style>{`
      .ai-study-shell {
        --ai-ink: #012360;
        --ai-ink-deep: #001633;
        --ai-secondary: #0d357d;
        --ai-gold: #e8a317;
        --ai-gold-deep: #d4920f;
        --ai-blush: #f7e6ec;
        --ai-blush-ink: #8b4a5c;
        --ai-soft: color-mix(in oklab, #012360 6%, white);
        --ai-line: color-mix(in oklab, #012360 10%, #e8edf5);
        --ai-muted: #5c6b82;
        --ai-card: #ffffff;
        --ai-shadow: 0 14px 32px -24px rgba(1, 35, 96, 0.4);
        --ai-gold-chip-bg: color-mix(in oklab, #e8a317 22%, white);
        --ai-gold-chip-ink: #7a5308;
      }

      /* Dark: lift ink/muted onto readable slate so every text-(--ai-*) stays clear */
      .dark .ai-study-shell {
        --ai-ink: #f1f5f9;
        --ai-ink-deep: #e2e8f0;
        --ai-secondary: #93c5fd;
        --ai-blush: color-mix(in oklab, #f7e6ec 18%, #1e1520);
        --ai-blush-ink: #f3c4d0;
        --ai-soft: rgba(255, 255, 255, 0.08);
        --ai-line: rgba(255, 255, 255, 0.12);
        --ai-muted: #a8b6cb;
        --ai-card: #111827;
        --ai-shadow: 0 14px 32px -24px rgba(0, 0, 0, 0.55);
        --ai-gold-chip-bg: color-mix(in oklab, #e8a317 28%, #1a1620);
        --ai-gold-chip-ink: #f6d889;
      }

      .ai-study-shell.dash-page {
        max-width: 1120px;
        gap: 0.75rem;
      }

      .ai-hl-card {
        position: relative;
        overflow: hidden;
        border-radius: 1.5rem;
        border: 1px solid rgba(1, 35, 96, 0.04);
        background: var(--ai-card);
        box-shadow: 0 14px 32px -22px rgba(1, 35, 96, 0.4);
        transition:
          transform 420ms cubic-bezier(0.34, 1.45, 0.64, 1),
          box-shadow 280ms ease;
      }
      .ai-hl-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 22px 40px -18px rgba(1, 35, 96, 0.38);
      }
      .dark .ai-hl-card {
        border-color: var(--ai-line);
        background: color-mix(in oklab, #0b1528 82%, #1e293b);
        box-shadow: var(--ai-shadow);
      }

      .ai-title {
        font-family: var(--font-display), "Syne Variable", sans-serif;
        font-weight: 700;
        letter-spacing: -0.03em;
        color: var(--ai-ink);
      }

      .ai-rise {
        animation: ai-rise-in 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .ai-rise-d1 { animation-delay: 30ms; }
      .ai-rise-d2 { animation-delay: 60ms; }
      .ai-rise-d3 { animation-delay: 90ms; }
      .ai-rise-d4 { animation-delay: 120ms; }

      .ai-pill-rail {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.28rem;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.95);
        border: 1px solid rgba(1, 35, 96, 0.06);
        box-shadow: 0 10px 22px -18px rgba(1, 35, 96, 0.35);
      }
      .dark .ai-pill-rail {
        background: rgba(15, 23, 42, 0.7);
        border-color: rgba(255, 255, 255, 0.08);
      }

      .ai-date-pill {
        min-width: 2.7rem;
        height: 2.85rem;
        padding: 0 0.45rem;
        border-radius: 999px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.1rem;
        color: var(--ai-muted);
        font-size: 0.58rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        transition: background 200ms ease, color 200ms ease, transform 200ms ease;
      }
      .ai-date-pill strong {
        font-size: 0.86rem;
        font-weight: 750;
        color: var(--ai-ink);
        letter-spacing: -0.02em;
        line-height: 1;
        text-transform: none;
      }
      .ai-date-pill[data-active="true"] {
        background: #012360;
        color: rgba(255, 255, 255, 0.7);
        transform: translateY(-1px);
        box-shadow: 0 10px 18px -12px rgba(1, 35, 96, 0.7);
      }
      .ai-date-pill[data-active="true"] strong { color: #fff; }
      .dark .ai-date-pill[data-active="true"] {
        background: #2563eb;
        color: rgba(255, 255, 255, 0.75);
        box-shadow: 0 10px 18px -12px rgba(37, 99, 235, 0.55);
      }

      .ai-cta {
        height: 2.5rem !important;
        border-radius: 999px !important;
        background: #012360 !important;
        color: #fff !important;
        font-weight: 700 !important;
        box-shadow: 0 12px 24px -14px rgba(1, 35, 96, 0.75);
      }
      .ai-cta:hover { background: #0d357d !important; }
      .dark .ai-cta {
        background: #2563eb !important;
        box-shadow: 0 12px 24px -14px rgba(37, 99, 235, 0.55);
      }
      .dark .ai-cta:hover { background: #3b82f6 !important; }

      .ai-icon-btn {
        display: grid;
        place-items: center;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 999px;
        background: #fff;
        border: 1px solid rgba(1, 35, 96, 0.06);
        color: var(--ai-muted);
      }
      .dark .ai-icon-btn {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.12);
        color: var(--ai-muted);
      }

      .ai-pulse-card {
        background:
          radial-gradient(120% 90% at 100% 0%, rgba(255, 255, 255, 0.55), transparent 50%),
          linear-gradient(145deg, #fff7ed 0%, #f7e6ec 48%, #f0d4c4 100%);
        color: var(--ai-ink);
      }
      .dark .ai-pulse-card {
        background: linear-gradient(145deg, #3a2030 0%, #2a1a28 55%, #1c1520 100%);
        color: #f7e6ec;
      }

      .ai-ecg {
        stroke-dasharray: 420;
        stroke-dashoffset: 420;
        animation: ai-ecg-draw 1.2s ease forwards 0.1s;
      }

      .ai-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.15rem;
        border-radius: 999px;
        padding: 0.2rem 0.5rem;
        font-size: 0.62rem;
        font-weight: 700;
        color: var(--ai-muted);
        background: var(--ai-soft);
      }
      .dark .ai-chip {
        background: rgba(255, 255, 255, 0.08);
        color: #cbd5e1;
      }

      .ai-bar-active {
        background: linear-gradient(180deg, #0d357d 0%, #012360 100%);
      }
      .dark .ai-bar-active {
        background: linear-gradient(180deg, #60a5fa 0%, #2563eb 100%);
      }
      .ai-bar-idle {
        background: color-mix(in oklab, #012360 14%, white);
      }
      .dark .ai-bar-idle { background: rgba(255, 255, 255, 0.14); }

      .ai-list-row {
        transition: background 160ms ease, transform 160ms ease;
      }
      .ai-list-row:hover { background: var(--ai-soft); }
      .ai-list-row[data-active="true"] {
        background: color-mix(in oklab, #012360 8%, white);
      }
      .dark .ai-list-row:hover,
      .dark .ai-list-row[data-active="true"] {
        background: rgba(255, 255, 255, 0.08);
      }

      .ai-tile-blush { background: var(--ai-blush); color: var(--ai-blush-ink); }
      .ai-tile-gold {
        background: var(--ai-gold-chip-bg);
        color: var(--ai-gold-chip-ink);
      }
      .ai-tile-navy {
        background: color-mix(in oklab, #012360 8%, white);
        color: #012360;
      }
      .dark .ai-tile-navy {
        background: rgba(147, 197, 253, 0.14);
        color: #dbeafe;
      }

      .ai-progress-track {
        height: 0.35rem;
        border-radius: 999px;
        background: var(--ai-soft);
        overflow: hidden;
      }
      .ai-progress-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #012360, #0d357d);
      }
      .dark .ai-progress-fill {
        background: linear-gradient(90deg, #60a5fa, #2563eb);
      }
      .ai-progress-fill-gold {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--ai-gold), var(--ai-gold-deep));
      }
      .ai-progress-fill-blush {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #c9a3b0, #8b4a5c);
      }

      /* Dense desktop workspace — columns stretch so rails meet the bento height */
      .ai-workspace {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      @media (min-width: 1100px) {
        .ai-workspace {
          display: grid;
          grid-template-columns: 15.5rem minmax(0, 1fr) 14.5rem;
          gap: 0.75rem;
          align-items: stretch;
        }
      }

      .ai-rail,
      .ai-side {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        min-height: 0;
      }
      @media (min-width: 1100px) {
        .ai-rail,
        .ai-side {
          height: 100%;
        }
        .ai-rail-grow,
        .ai-side-grow {
          flex: 1 1 auto;
          min-height: 0;
          display: flex;
          flex-direction: column;
        }
      }

      .ai-bento {
        display: grid;
        gap: 0.75rem;
        grid-template-columns: 1fr;
      }
      @media (min-width: 720px) {
        .ai-bento {
          grid-template-columns: 1fr 1.2fr;
        }
        .ai-bento-pulse { grid-column: 1; }
        .ai-bento-activity { grid-column: 2; }
        .ai-bento-mix { grid-column: 1 / -1; }
      }

      .ai-materials-list {
        flex: 1 1 auto;
        min-height: 8rem;
        max-height: 14rem;
        overflow-y: auto;
      }
      @media (min-width: 1100px) {
        .ai-materials-list {
          max-height: none;
        }
      }

      .ai-modal-shell {
        overflow: hidden;
        border-radius: 1.6rem !important;
        border: 1px solid rgba(1, 35, 96, 0.08) !important;
        padding: 0 !important;
        gap: 0 !important;
        background: #fff !important;
        box-shadow: 0 28px 60px -28px rgba(1, 35, 96, 0.45) !important;
        display: flex !important;
        flex-direction: column !important;
      }
      .dark .ai-modal-shell {
        background: #0f172a !important;
        border-color: rgba(255, 255, 255, 0.08) !important;
      }
      .ai-modal-hero {
        padding: 1.25rem 1.35rem 1rem;
        background:
          radial-gradient(120% 100% at 100% 0%, color-mix(in oklab, var(--ai-gold) 18%, transparent), transparent 55%),
          linear-gradient(145deg, #012360 0%, #0d357d 100%);
        color: #fff;
      }
      .ai-modal-body {
        padding: 1.1rem 1.35rem 1.35rem;
        display: grid;
        gap: 0.7rem;
      }
      .ai-modal-field {
        border-radius: 1rem !important;
        border: 0 !important;
        background: #f4f6f9 !important;
        box-shadow: none !important;
      }
      .dark .ai-modal-field {
        background: rgba(255, 255, 255, 0.06) !important;
      }
      .ai-upload-zone {
        border-radius: 1.15rem;
        border: 1.5px dashed color-mix(in oklab, var(--ai-ink) 28%, transparent);
        background: color-mix(in oklab, var(--ai-ink) 4%, white);
        padding: 1rem;
      }
      .dark .ai-upload-zone {
        background: rgba(255, 255, 255, 0.04);
        border-color: rgba(255, 255, 255, 0.16);
      }

      /* Force UploadThing button visibility inside modal */
      .ai-upload-zone [data-ut-element="button"],
      .ai-upload-zone label[data-ut-element="button"],
      .ai-upload-zone button[data-ut-element="button"] {
        position: relative !important;
        display: inline-flex !important;
        visibility: visible !important;
        opacity: 1 !important;
        width: 100% !important;
        max-width: 16rem !important;
        height: 2.75rem !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: 999px !important;
        background: #012360 !important;
        color: #fff !important;
        font-size: 0.875rem !important;
        font-weight: 700 !important;
      }
      .ai-upload-zone [data-ut-element="allowed-content"] {
        display: block !important;
        visibility: visible !important;
        color: var(--ai-muted) !important;
        font-size: 0.7rem !important;
        margin-top: 0.35rem !important;
      }
      .dark .ai-modal-field,
      .dark .ai-modal-field input,
      .dark .ai-modal-field textarea,
      .dark .ai-modal-body,
      .dark .ai-modal-shell {
        color: #e2e8f0;
      }
      .dark .ai-modal-body label,
      .dark .ai-modal-body .text-muted-foreground {
        color: #a8b6cb !important;
      }

      @keyframes ai-rise-in {
        from { opacity: 0; transform: translateY(10px) scale(0.99); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes ai-ecg-draw {
        to { stroke-dashoffset: 0; }
      }

      @media (prefers-reduced-motion: reduce) {
        .ai-rise, .ai-ecg { animation: none !important; }
        .ai-ecg { stroke-dashoffset: 0; }
        .ai-date-pill[data-active="true"] { transform: none !important; }
      }
    `}</style>
  );
}
