export default function PublicStyles() {
  return (
    <style>{`
      .pub {
        --pub-ink: #012360;
        --pub-deep: #0D357D;
        --pub-gold: #E8A317;
        --pub-muted: #F3F5F8;
        --pub-line: rgba(1, 35, 96, 0.08);
        --pub-grey: #6b7280;
        /* Solid brand surfaces/CTAs — stay navy in both themes */
        --pub-brand: #012360;
        --pub-brand-deep: #0D357D;
        --pub-on-brand: #ffffff;
        --pub-on-gold: #012360;
        font-family: "Manrope Variable", "Manrope", ui-sans-serif, sans-serif;
        color: var(--pub-ink);
        background: #fff;
      }
      .dark .pub {
        --pub-ink: #eef3fb;
        --pub-deep: #c5d3ea;
        --pub-muted: rgba(255, 255, 255, 0.08);
        --pub-line: rgba(255, 255, 255, 0.14);
        --pub-grey: #b6c2d4;
        --pub-brand: #0a2f6e;
        --pub-brand-deep: #16448f;
        --pub-on-brand: #ffffff;
        --pub-on-gold: #012360;
        background: transparent;
        color: var(--pub-ink);
      }
      /* About page — shell + main go clear so the live map is the canvas */
      html.about-map-page .pub,
      html.about-map-page .pub main {
        background: transparent !important;
      }
      html.about-map-page .about-page {
        background: transparent;
      }
      html.about-map-page .about-oyo-map {
        position: fixed;
        inset: 0;
        z-index: 0;
        width: 100%;
        height: 100svh;
        min-height: 100svh;
      }
      /* Spacer lets the page scroll; sheet above is solid and readable */
      html.about-map-page .about-map-spacer {
        pointer-events: none;
      }
      html.about-map-page .about-oyo-map .pointer-events-auto {
        pointer-events: auto;
      }
      html.about-map-page .about-map-sheet {
        background: #ffffff;
        isolation: isolate;
      }
      html.dark.about-map-page .about-map-sheet {
        background: #0b1220;
      }
      html.about-map-page .about-oyo-map .maplibregl-map {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      html.about-map-page .about-oyo-map .maplibregl-ctrl-attrib {
        background: rgba(255, 255, 255, 0.72) !important;
        border-radius: 8px;
        font-size: 10px;
      }
      .about-map-pin {
        position: relative;
        width: 28px;
        height: 36px;
        cursor: pointer;
      }
      .about-map-pin-dot {
        position: absolute;
        left: 50%;
        bottom: 0;
        width: 18px;
        height: 18px;
        border-radius: 999px 999px 999px 2px;
        background: #012360;
        border: 2.5px solid #E8A317;
        transform: translateX(-50%) rotate(-45deg);
        box-shadow: 0 8px 16px -6px rgba(1, 35, 96, 0.55);
      }
      .about-map-pin-ring {
        position: absolute;
        left: 50%;
        bottom: -4px;
        width: 22px;
        height: 8px;
        border-radius: 999px;
        background: rgba(1, 35, 96, 0.2);
        transform: translateX(-50%);
      }
      .about-map-sheet {
        min-height: 70vh;
      }
      .pub .font-display {
        font-family: "Syne Variable", "Syne", ui-sans-serif, sans-serif;
        letter-spacing: -0.04em;
      }
      /* Opened newspaper — mostly clean sheet, a few hand-torn bites */
      .pub-newsdesk {
        --news-paper: #ffffff;
        --news-ink: #012360;
        --news-mute: #5a6475;
        --news-rule: rgba(1, 35, 96, 0.16);
        --news-accent: var(--pub-gold);
        width: 98.9%;
        margin-inline: auto;
      }
      .dark .pub-newsdesk {
        --news-paper: #1a2030;
        --news-ink: #eef3fb;
        --news-mute: #9aa8bc;
        --news-rule: rgba(238, 243, 251, 0.16);
      }
      .pub-news-stage {
        position: relative;
        width: 100%;
        padding: 0.25rem 0;
        filter: drop-shadow(0 18px 32px rgba(1, 35, 96, 0.22));
      }
      .dark .pub-news-stage {
        filter: drop-shadow(0 18px 32px rgba(0, 0, 0, 0.55));
      }
      .pub-news-spread {
        position: relative;
        isolation: isolate;
        width: 100%;
        background-color: var(--news-paper);
        background-image:
          radial-gradient(ellipse 48% 32% at 4% 6%, rgba(186, 132, 58, 0.22), transparent 68%),
          radial-gradient(ellipse 42% 34% at 97% 4%, rgba(168, 118, 48, 0.18), transparent 66%),
          radial-gradient(ellipse 52% 38% at 98% 96%, rgba(176, 124, 52, 0.2), transparent 70%),
          radial-gradient(ellipse 44% 30% at 3% 94%, rgba(150, 100, 40, 0.16), transparent 68%),
          radial-gradient(circle 120px at 18% 48%, rgba(145, 98, 42, 0.1), transparent 72%),
          radial-gradient(circle 95px at 82% 28%, rgba(132, 90, 36, 0.09), transparent 70%),
          radial-gradient(circle 140px at 58% 82%, rgba(170, 120, 55, 0.08), transparent 74%),
          radial-gradient(ellipse 100% 50% at 50% 108%, rgba(210, 175, 110, 0.14), transparent 55%),
          linear-gradient(180deg, #ffffff 0%, #fffcf7 48%, #f6f0e4 100%);
        border: none;
        /* Real deckled / hand-torn silhouette (matches vintage newspaper PNG) */
        -webkit-mask-image: url("/news-torn-mask.png");
        mask-image: url("/news-torn-mask.png");
        -webkit-mask-size: 100% 100%;
        mask-size: 100% 100%;
        -webkit-mask-repeat: no-repeat;
        mask-repeat: no-repeat;
        -webkit-mask-mode: alpha;
        mask-mode: alpha;
        overflow: hidden;
      }
      .dark .pub-news-spread {
        background-image:
          radial-gradient(ellipse 48% 32% at 4% 6%, rgba(196, 148, 78, 0.12), transparent 68%),
          radial-gradient(ellipse 42% 34% at 97% 4%, rgba(170, 120, 55, 0.1), transparent 66%),
          radial-gradient(ellipse 52% 38% at 98% 96%, rgba(186, 140, 70, 0.12), transparent 70%),
          radial-gradient(ellipse 44% 30% at 3% 94%, rgba(160, 112, 48, 0.1), transparent 68%),
          linear-gradient(180deg, #1e2533 0%, var(--news-paper) 55%, #141924 100%);
      }
      /* Center fold */
      .pub-news-spread::before {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 32px;
        transform: translateX(-50%);
        pointer-events: none;
        z-index: 3;
        background: linear-gradient(
          90deg,
          rgba(1, 35, 96, 0.05) 0%,
          rgba(1, 35, 96, 0.16) 46%,
          rgba(0, 0, 0, 0.16) 50%,
          rgba(1, 35, 96, 0.16) 54%,
          rgba(1, 35, 96, 0.05) 100%
        );
        opacity: 0;
      }
      @media (min-width: 768px) {
        .pub-news-spread::before { opacity: 1; }
      }
      .dark .pub-news-spread::before {
        background: linear-gradient(
          90deg,
          rgba(0, 0, 0, 0.15) 0%,
          rgba(0, 0, 0, 0.4) 46%,
          rgba(0, 0, 0, 0.55) 50%,
          rgba(0, 0, 0, 0.4) 54%,
          rgba(0, 0, 0, 0.15) 100%
        );
      }
      /* Soft age wash + edge thickness */
      .pub-news-spread::after {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 2;
        background:
          linear-gradient(90deg, rgba(120, 80, 30, 0.07), transparent 8%, transparent 92%, rgba(120, 80, 30, 0.07)),
          linear-gradient(180deg, rgba(160, 110, 50, 0.05), transparent 9%, transparent 88%, rgba(140, 95, 40, 0.09));
        box-shadow: inset 0 0 28px rgba(120, 80, 30, 0.08);
      }
      /* Inner safe frame — keeps every line clear of the torn rim */
      .pub-news-safe {
        position: relative;
        z-index: 1;
        padding: 0.65rem 0.85rem 1.15rem;
      }
      @media (min-width: 640px) {
        .pub-news-safe { padding: 0.85rem 1.25rem 1.4rem; }
      }
      @media (min-width: 768px) {
        .pub-news-safe { padding: 1rem 1.5rem 1.65rem; }
      }
      .pub-news-masthead {
        position: relative;
        z-index: 4;
        text-align: center;
        padding: 1.1rem 0.75rem 1.05rem;
        border-bottom: 3px double var(--news-rule);
      }
      .pub-news-masthead-meta {
        position: relative;
        z-index: 5;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 0.35rem 0.75rem;
        max-width: 100%;
        margin-inline: auto;
        padding-inline: 0.25rem;
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--news-mute);
        line-height: 1.45;
        text-wrap: balance;
      }
      @media (min-width: 640px) {
        .pub-news-masthead-meta { font-size: 11px; letter-spacing: 0.16em; }
      }
      .pub-news-pages {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        gap: 0;
        padding-bottom: 0.35rem;
      }
      /* Phone only: Trending Events first; tablet+ matches desktop spread */
      .pub-news-page-right {
        order: -1;
        min-width: 0;
        border-bottom: 1px solid var(--news-rule);
      }
      .pub-news-page-left {
        order: 1;
        min-width: 0;
        border-bottom: 0;
      }
      @media (min-width: 768px) {
        .pub-news-pages {
          display: grid;
          grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.35fr);
          align-items: stretch;
        }
        .pub-news-page-left {
          order: 0;
          box-shadow: inset -14px 0 24px -22px rgba(1, 35, 96, 0.35);
        }
        .pub-news-page-right {
          order: 0;
          border-bottom: 0;
          box-shadow: inset 14px 0 24px -22px rgba(1, 35, 96, 0.35);
        }
      }
      .pub-news-kicker {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--news-mute);
      }
      .pub-news-dateline {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--news-mute);
      }
      .pub-news-lede {
        font-size: 13.5px;
        line-height: 1.65;
        color: var(--news-mute);
      }
      .pub-news-byline {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--news-mute);
      }
      .pub-wrap {
        width: 98.9%;
        max-width: 1120px;
        margin-inline: auto;
      }
      @media (min-width: 768px) {
        .pub-wrap { width: min(1120px, calc(100% - 3rem)); }
      }
      /* Mobile: all public cards / containers share the same width band */
      @media (max-width: 767.98px) {
        .pub-wrap,
        .pub-newsdesk {
          width: 98.9%;
          max-width: 98.9%;
          margin-inline: auto;
          box-sizing: border-box;
        }
      }
      /*
        Flicker-safe AOS:
        - Default = fully visible (no hide-on-load)
        - Only .aos-pending (set in useLayoutEffect for below-fold) is hidden
        - No competing pub-rise/pub-soft opacity entrances
      */
      [data-aos] {
        opacity: 1;
        transform: none;
      }
      .pub-aos-ready [data-aos].aos-pending {
        opacity: 0;
        transform: translate3d(0, 12px, 0);
      }
      .pub-aos-ready [data-aos].aos-animate {
        opacity: 1;
        transform: none;
        transition:
          opacity 520ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      @media (prefers-reduced-motion: reduce) {
        .pub-aos-ready [data-aos],
        .pub-aos-ready [data-aos].aos-pending,
        .pub-aos-ready [data-aos].aos-animate {
          opacity: 1 !important;
          transform: none !important;
          transition: none !important;
        }
      }
      /* .pub-rise / .pub-soft kept as class hooks; entrance is PubAos only (no opacity flash) */
      .pub-soft-lift {
        transition:
          transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 420ms ease,
          border-color 320ms ease;
      }
      .pub-soft-lift:hover {
        transform: translateY(-3px);
        box-shadow: 0 18px 36px -24px rgba(1, 35, 96, 0.35);
      }
      .dark .pub-soft-lift:hover {
        box-shadow: 0 18px 36px -24px rgba(0, 0, 0, 0.55);
      }
      @keyframes pub-soft {
        from { opacity: 0; transform: translateY(14px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .pub-float { animation: pub-float 6s ease-in-out infinite; }
      .pub-float-b { animation: pub-float 7.2s ease-in-out infinite; animation-delay: -2.4s; }
      .pub-float-c { animation: pub-float 5.4s ease-in-out infinite; animation-delay: -1.1s; }

      /* About page — content floats over the full-bleed map */
      .about-on-map [data-aos] {
        position: relative;
      }
      .about-on-map .pub-soft-card {
        background-color: color-mix(in oklab, #fff 78%, transparent);
        backdrop-filter: blur(12px);
      }
      .about-on-map section.bg-\(--pub-muted\)\/60,
      .about-on-map .bg-\(--pub-muted\)\/60,
      .about-on-map .bg-\(--pub-muted\)\/35\! {
        background: color-mix(in oklab, var(--pub-muted) 28%, transparent) !important;
      }
      .about-on-map .pub-showcase-frame {
        background-color: color-mix(in oklab, #fff 72%, transparent) !important;
        backdrop-filter: blur(14px);
      }

      /* Meet-the-levels — chat-bubble collage (hard navy offset shadows) */
      .laps-chat-stage {
        position: relative;
        isolation: isolate;
        width: 100%;
        max-width: 64rem;
        margin-inline: auto;
        min-height: 34rem;
      }
      @media (min-width: 640px) {
        .laps-chat-stage { min-height: 38rem; }
      }
      @media (min-width: 1024px) {
        .laps-chat-stage { min-height: 42rem; }
      }
      .laps-chat-blob {
        position: absolute;
        border-radius: 60% 40% 55% 45% / 45% 55% 40% 60%;
        background: #b7d9b8;
        opacity: 0.55;
        pointer-events: none;
      }
      .dark .laps-chat-blob {
        background: #2a4a35;
        opacity: 0.45;
      }
      .laps-chat-bubble {
        position: absolute;
        z-index: 2;
        border-radius: 1.35rem;
        padding: 0.9rem 1.15rem;
        color: #171717;
        box-shadow: 7px 7px 0 #012360;
        transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .laps-chat-bubble:hover {
        transform: translate(-2px, -2px);
        z-index: 8;
      }
      .laps-chat-bubble.is-white { background: #fff; }
      .laps-chat-bubble.is-sky { background: #9ec9ea; color: #012360; }
      .laps-chat-bubble.is-sun { background: #f2d45c; }
      .laps-chat-bubble.is-round {
        border-radius: 1.75rem;
      }
      .laps-chat-bubble .laps-chat-lines {
        display: grid;
        gap: 0.4rem;
      }
      .laps-chat-bubble .laps-chat-lines > span {
        display: block;
        height: 0.45rem;
        border-radius: 999px;
        background: currentColor;
        opacity: 0.22;
      }
      .laps-chat-tail {
        position: absolute;
        width: 0;
        height: 0;
        border-style: solid;
      }
      .laps-chat-tail.is-bl {
        left: 1.1rem;
        bottom: -0.72rem;
        border-width: 0.75rem 0.85rem 0 0;
        border-color: currentColor transparent transparent transparent;
        filter: drop-shadow(7px 7px 0 #012360);
      }
      .laps-chat-tail.is-br {
        right: 1.1rem;
        bottom: -0.72rem;
        border-width: 0.75rem 0 0 0.85rem;
        border-color: currentColor transparent transparent transparent;
        filter: drop-shadow(7px 7px 0 #012360);
      }
      .laps-chat-avatar {
        position: absolute;
        z-index: 3;
        width: 2.65rem;
        height: 2.65rem;
        border-radius: 999px;
        border: 2.5px solid #fff;
        box-shadow: 4px 4px 0 #012360;
        overflow: hidden;
      }
      .laps-chat-swoosh {
        position: absolute;
        z-index: 1;
        width: 2.75rem;
        height: 1.1rem;
        border: 2.5px solid #7eb6e0;
        border-radius: 999px 999px 999px 0;
        border-bottom-color: transparent;
        border-left-color: transparent;
        opacity: 0.85;
        pointer-events: none;
      }
      .laps-meet-cta-dark {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        border-radius: 999px;
        background: #171717;
        color: #fff;
        padding: 0.85rem 1.35rem;
        font-size: 0.9375rem;
        font-weight: 600;
        letter-spacing: -0.01em;
        box-shadow: 5px 5px 0 #012360;
        transition: transform 220ms ease, background 220ms ease;
      }
      .laps-meet-cta-dark:hover {
        background: #012360;
        transform: translate(-1px, -1px);
      }
      .laps-meet-cta-sage {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        border-radius: 999px;
        background: #d7e4d7;
        color: #171717;
        padding: 0.85rem 1.35rem;
        font-size: 0.9375rem;
        font-weight: 600;
        letter-spacing: -0.01em;
        box-shadow: 5px 5px 0 #012360;
        transition: transform 220ms ease, filter 220ms ease;
      }
      .laps-meet-cta-sage:hover {
        filter: brightness(0.97);
        transform: translate(-1px, -1px);
      }
      .laps-meet-help-icon {
        display: inline-flex;
        width: 2.75rem;
        height: 2.75rem;
        align-items: center;
        justify-content: center;
        border-radius: 999px;
        background: #d7e4d7;
        color: #1a2332;
        box-shadow: 3px 3px 0 #012360;
      }
      /*
        Solt Wagner coverflow — classic translateX + rotateY arc.
        Left panels tip toward center (rotateY +); right tip in (rotateY −).
        Center pops forward. Outer slides clip at the stage edges.
      */
      .pub-coverflow {
        position: relative;
        width: 100%;
        height: 320px;
        overflow: hidden;
        perspective: 900px;
        perspective-origin: 50% 50%;
      }
      .pub-cf-stage {
        position: absolute;
        inset: 0;
        transform-style: preserve-3d;
      }
      .pub-cf-slide {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 160px;
        height: 260px;
        margin-left: -80px;
        margin-top: -130px;
        transform-style: preserve-3d;
        will-change: transform, opacity;
        transition:
          transform 560ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 420ms ease;
        pointer-events: none;
      }
      .pub-cf-slide.pub-cf-no-tween {
        transition: none !important;
      }
      .pub-cf-nav {
        border: 1px solid var(--pub-line);
        background: var(--pub-muted);
        color: var(--pub-ink);
        box-shadow: 0 10px 24px -14px rgba(15, 23, 42, 0.45);
        backdrop-filter: blur(10px);
        transition: transform 200ms ease, background 200ms ease;
      }
      .pub-cf-nav:hover { transform: scale(1.05); }
      .dark .pub-cf-nav {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.12);
        color: #eef3fb;
        box-shadow: 0 12px 28px -14px rgba(0, 0, 0, 0.55);
      }
      .pub-cf-face {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        border-radius: 1.25rem;
        background: #eceff3;
        box-shadow: 0 20px 40px -20px rgba(15, 23, 42, 0.4);
        backface-visibility: hidden;
      }
      .dark .pub-cf-face {
        background: #152033;
        box-shadow: 0 22px 48px -18px rgba(0, 0, 0, 0.65);
        outline: 1px solid rgba(255, 255, 255, 0.08);
      }
      .pub-cf-caption {
        position: absolute;
        inset-inline: 0;
        bottom: 0;
        padding: 2.5rem 0.85rem 0.85rem;
        background: linear-gradient(
          to top,
          rgba(1, 35, 96, 0.92) 0%,
          rgba(1, 35, 96, 0.55) 55%,
          transparent 100%
        );
      }
      .dark .pub-cf-caption {
        background: linear-gradient(
          to top,
          rgba(0, 0, 0, 0.88) 0%,
          rgba(0, 0, 0, 0.45) 55%,
          transparent 100%
        );
      }
      .pub-cta-ghost {
        border: 1px solid rgba(1, 35, 96, 0.12);
        background: #fff;
        color: #012360;
        box-shadow: 0 10px 28px -18px rgba(1, 35, 96, 0.45);
      }
      .dark .pub-cta-ghost {
        border-color: rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: #eef3fb;
        box-shadow: 0 12px 28px -18px rgba(0, 0, 0, 0.55);
      }
      .pub-cta-solid {
        background: var(--pub-brand);
        color: var(--pub-on-brand);
      }
      .dark .pub-cta-solid {
        background: var(--pub-gold);
        color: var(--pub-on-gold);
      }
      /* Tight ribbon spacing — panels almost touch, concave arc */
      .pub-cf-on3 { transform: translateX(-240px) rotateY(58deg) translateZ(-70px) scale(0.9); z-index: 1; }
      .pub-cf-on2 { transform: translateX(-160px) rotateY(44deg) translateZ(-35px) scale(0.94); z-index: 2; }
      .pub-cf-on1 { transform: translateX(-80px) rotateY(30deg) translateZ(-5px) scale(0.97); z-index: 3; }
      .pub-cf-o0  { transform: translateX(0) rotateY(0deg) translateZ(70px) scale(1); z-index: 5; }
      .pub-cf-o1  { transform: translateX(80px) rotateY(-30deg) translateZ(-5px) scale(0.97); z-index: 3; }
      .pub-cf-o2  { transform: translateX(160px) rotateY(-44deg) translateZ(-35px) scale(0.94); z-index: 2; }
      .pub-cf-o3  { transform: translateX(240px) rotateY(-58deg) translateZ(-70px) scale(0.9); z-index: 1; }
      @media (min-width: 640px) {
        .pub-coverflow { height: 380px; perspective: 1000px; }
        .pub-cf-slide { width: 190px; height: 310px; margin-left: -95px; margin-top: -155px; }
        .pub-cf-on3 { transform: translateX(-290px) rotateY(58deg) translateZ(-80px) scale(0.9); }
        .pub-cf-on2 { transform: translateX(-195px) rotateY(44deg) translateZ(-40px) scale(0.94); }
        .pub-cf-on1 { transform: translateX(-98px) rotateY(30deg) translateZ(-6px) scale(0.97); }
        .pub-cf-o0  { transform: translateX(0) rotateY(0deg) translateZ(85px) scale(1); }
        .pub-cf-o1  { transform: translateX(98px) rotateY(-30deg) translateZ(-6px) scale(0.97); }
        .pub-cf-o2  { transform: translateX(195px) rotateY(-44deg) translateZ(-40px) scale(0.94); }
        .pub-cf-o3  { transform: translateX(290px) rotateY(-58deg) translateZ(-80px) scale(0.9); }
      }
      @media (min-width: 1024px) {
        .pub-coverflow { height: 440px; perspective: 1100px; }
        .pub-cf-slide { width: 220px; height: 360px; margin-left: -110px; margin-top: -180px; }
        .pub-cf-face { border-radius: 1.4rem; }
        .pub-cf-on3 { transform: translateX(-340px) rotateY(60deg) translateZ(-95px) scale(0.88); }
        .pub-cf-on2 { transform: translateX(-230px) rotateY(46deg) translateZ(-48px) scale(0.93); }
        .pub-cf-on1 { transform: translateX(-115px) rotateY(32deg) translateZ(-8px) scale(0.97); }
        .pub-cf-o0  { transform: translateX(0) rotateY(0deg) translateZ(100px) scale(1.04); }
        .pub-cf-o1  { transform: translateX(115px) rotateY(-32deg) translateZ(-8px) scale(0.97); }
        .pub-cf-o2  { transform: translateX(230px) rotateY(-46deg) translateZ(-48px) scale(0.93); }
        .pub-cf-o3  { transform: translateX(340px) rotateY(-60deg) translateZ(-95px) scale(0.88); }
      }
      .pub-glow {
        background: radial-gradient(circle at 50% 40%, rgba(232,163,23,0.55), transparent 62%);
      }
      .pub-underline {
        position: relative;
        display: inline-block;
      }
      .pub-underline::after {
        content: "";
        position: absolute;
        left: -2%;
        right: -6%;
        bottom: 0.06em;
        height: 0.18em;
        border-radius: 999px;
        background: var(--pub-gold);
        opacity: 0.9;
        transform: rotate(-1.2deg);
        animation: pub-underline 900ms cubic-bezier(0.22, 1, 0.36, 1) 280ms both;
        transform-origin: left center;
      }
      .pub-dash {
        stroke-dasharray: 2.75 5.5;
        animation: pub-dash 26s linear infinite;
      }
      .pub-hero-stage {
        background: #fff;
      }
      .dark .pub-hero-stage {
        background:
          radial-gradient(ellipse 70% 50% at 50% 0%, rgba(232, 163, 23, 0.08), transparent 55%),
          radial-gradient(ellipse 60% 45% at 80% 80%, rgba(13, 53, 125, 0.35), transparent 50%),
          #0b1220;
      }
      .pub-glass {
        background: rgba(255, 255, 255, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.85);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        box-shadow: 0 18px 40px -22px rgba(15, 23, 42, 0.35);
      }
      .pub-glass-ink {
        background: rgba(1, 35, 96, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.08);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        box-shadow: 0 22px 44px -20px rgba(1, 35, 96, 0.55);
      }
      .pub-dot-field {
        background-image: radial-gradient(circle, rgba(1, 35, 96, 0.28) 1.1px, transparent 1.25px);
        background-size: 9px 9px;
      }
      .pub-card {
        transition: transform 400ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 400ms ease;
      }
      .pub-card:hover {
        transform: translateY(-4px) scale(1.01);
        box-shadow: 0 22px 44px -26px rgba(1, 35, 96, 0.35);
      }
      .pub-arrow {
        transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .group:hover .pub-arrow { transform: rotate(45deg) scale(1.06); }
      .pub-pill-cta {
        transition: transform 320ms ease, background 320ms ease;
      }
      .pub-pill-cta:hover { transform: scale(1.02); }
      @keyframes pub-rise {
        from { opacity: 0; transform: translateY(16px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes pub-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
      }
      @keyframes pub-bounce-soft {
        0%, 100% { transform: translateY(0); }
        40% { transform: translateY(-12px); }
        60% { transform: translateY(-6px); }
      }
      @keyframes pub-bounce-in {
        0% { opacity: 0; transform: translateY(18px) scale(0.96); }
        55% { opacity: 1; transform: translateY(-6px) scale(1.02); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes pub-tilt-float {
        0%, 100% { transform: translateY(0) rotate(-2deg); }
        50% { transform: translateY(-14px) rotate(1.5deg); }
      }
      .pub-bounce { animation: pub-bounce-soft 2.8s ease-in-out infinite; }
      .pub-bounce-b { animation: pub-bounce-soft 3.4s ease-in-out infinite; animation-delay: -1.2s; }
      .pub-bounce-in { animation: pub-bounce-in 0.7s cubic-bezier(0.34, 1.4, 0.64, 1) both; }
      .pub-tilt-float { animation: pub-tilt-float 5.5s ease-in-out infinite; }
      .pub-soft-card {
        transition: transform 0.35s cubic-bezier(0.34, 1.4, 0.64, 1), box-shadow 0.35s ease;
      }
      .pub-soft-card:hover {
        transform: translateY(-6px) scale(1.015);
        box-shadow: 0 22px 40px -24px rgba(1, 35, 96, 0.35);
      }
      .pub-showcase-frame {
        border-radius: 1.5rem;
        border: 1px solid var(--pub-line);
        background: #fff;
        box-shadow: 0 28px 60px -32px rgba(1, 35, 96, 0.4);
        overflow: hidden;
      }
      .dark .pub-showcase-frame {
        background: #121a28;
        border-color: rgba(255, 255, 255, 0.1);
        box-shadow: 0 28px 60px -32px rgba(0, 0, 0, 0.55);
      }
      @keyframes pub-underline {
        from { transform: rotate(-1.2deg) scaleX(0); opacity: 0; }
        to { transform: rotate(-1.2deg) scaleX(1); opacity: 0.9; }
      }
      @keyframes pub-dash {
        to { stroke-dashoffset: -240; }
      }
      /* Centered public nav modal — bounce + staggered links */
      .pub-menu-modal[data-slot="dialog-content"] {
        /* Portaled outside .pub — redeclare tokens so CTAs/icons resolve */
        --pub-ink: #012360;
        --pub-gold: #E8A317;
        --pub-grey: #6b7280;
        --pub-line: rgba(1, 35, 96, 0.08);
        --pub-brand: #012360;
        --pub-brand-deep: #0D357D;
        --pub-on-brand: #ffffff;
        --pub-on-gold: #012360;
        z-index: 60 !important;
        left: 50% !important;
        top: 50% !important;
        width: 98% !important;
        max-width: 98% !important;
        height: min(72vh, 30rem) !important;
        max-height: min(72vh, 30rem) !important;
        transition: none !important;
        background-color: #ffffff !important;
        background-image:
          linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.78) 45%, rgba(255,255,255,0.88) 100%),
          var(--pub-menu-map) !important;
        background-size: cover !important;
        background-position: center !important;
        background-repeat: no-repeat !important;
        /* Kill shadcn zoom/fade so they don't fight the bounce */
        --tw-enter-scale: 1 !important;
        --tw-exit-scale: 1 !important;
        --tw-enter-opacity: 1 !important;
        --tw-exit-opacity: 1 !important;
      }
      .dark .pub-menu-modal[data-slot="dialog-content"] {
        --pub-ink: #eef3fb;
        --pub-grey: #b6c2d4;
        --pub-line: rgba(255, 255, 255, 0.14);
        --pub-brand: #93c5fd;
        --pub-brand-deep: #60a5fa;
        background-color: #0f172a !important;
        background-image:
          linear-gradient(180deg, rgba(15,23,42,0.94) 0%, rgba(15,23,42,0.86) 45%, rgba(15,23,42,0.92) 100%),
          var(--pub-menu-map) !important;
        border-color: rgba(255, 255, 255, 0.12) !important;
        box-shadow: 0 32px 80px -28px rgba(0, 0, 0, 0.7) !important;
      }
      /* Close control above hub stage (stage is z-10 and fills the modal) */
      .pub-menu-modal[data-slot="dialog-content"] [data-slot="dialog-close"] {
        position: absolute !important;
        top: 0.65rem !important;
        right: 0.65rem !important;
        z-index: 80 !important;
        pointer-events: auto !important;
        border-radius: 9999px !important;
        background: #c9d7ec !important;
        color: #012360 !important;
      }
      .pub-menu-modal[data-slot="dialog-content"] [data-slot="dialog-close"]:hover {
        background: #b7c9e3 !important;
      }
      .dark .pub-menu-modal[data-slot="dialog-content"] [data-slot="dialog-close"] {
        background: rgba(255, 255, 255, 0.12) !important;
        color: #eef3fb !important;
      }
      .dark .pub-menu-modal[data-slot="dialog-content"] [data-slot="dialog-close"]:hover {
        background: rgba(255, 255, 255, 0.2) !important;
      }
      .pub-menu-modal .pub-hub-join {
        background-color: #012360 !important;
        color: #ffffff !important;
      }
      .dark .pub-menu-modal .pub-hub-join {
        background-color: #2563eb !important;
      }
      .pub-menu-modal .pub-hub-login {
        border-color: rgba(1, 35, 96, 0.2) !important;
        background: #c9d7ec !important;
        color: #012360 !important;
      }
      .dark .pub-menu-modal .pub-hub-login {
        border-color: rgba(255, 255, 255, 0.16) !important;
        background: rgba(255, 255, 255, 0.1) !important;
        color: #eef3fb !important;
      }
      /* Tablet: same 98% width band */
      @media (min-width: 640px) and (max-width: 1023.98px) {
        .pub-menu-modal[data-slot="dialog-content"] {
          width: 98% !important;
          max-width: 98% !important;
          height: min(68vh, 34rem) !important;
          max-height: min(68vh, 34rem) !important;
        }
        .pub-hub-core {
          width: 12.75rem !important;
          padding: 0.85rem 1rem !important;
        }
        .pub-hub-side {
          width: 3.75rem;
          height: min(74%, 21rem);
        }
        .pub-hub-side-l { left: 0.65rem; }
        .pub-hub-side-r { right: 0.65rem; }
        .pub-hub-node-icon {
          width: 2.45rem;
          height: 2.45rem;
        }
        .pub-hub-node-label {
          max-width: 3.6rem;
          font-size: 10px;
        }
      }
      /* Desktop: 80% width */
      @media (min-width: 1024px) {
        .pub-menu-modal[data-slot="dialog-content"] {
          width: 80% !important;
          max-width: 80% !important;
          height: min(70vh, 36rem) !important;
          max-height: min(70vh, 36rem) !important;
        }
      }
      .pub-menu-modal[data-slot="dialog-content"][data-state="open"],
      .pub-menu-modal[data-slot="dialog-content"][data-open],
      .pub-menu-modal[data-slot="dialog-content"][data-open="true"] {
        opacity: 1;
        visibility: visible;
        animation: pub-menu-bounce-in 560ms cubic-bezier(0.22, 1.35, 0.36, 1) both !important;
      }
      .pub-menu-modal[data-slot="dialog-content"][data-state="closed"],
      .pub-menu-modal[data-slot="dialog-content"][data-closed],
      .pub-menu-modal[data-slot="dialog-content"][data-closed="true"] {
        animation: pub-menu-bounce-out 240ms ease-in both !important;
      }
      @keyframes pub-menu-bounce-in {
        0% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.86);
        }
        60% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1.04);
        }
        100% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
      }
      @keyframes pub-menu-bounce-out {
        from {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
        to {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.92);
        }
      }
      @keyframes pub-menu-link-in {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .pub-menu-modal[data-state="open"] .pub-menu-link,
      .pub-menu-modal[data-open] .pub-menu-link,
      .pub-menu-modal[data-open="true"] .pub-menu-link {
        animation: pub-menu-link-in 400ms cubic-bezier(0.22, 1, 0.36, 1) both;
        animation-delay: calc(90ms + (var(--i, 0) * 36ms));
      }
      /* Horizontal hub-and-spoke menu — compact */
      .pub-hub-stage {
        min-height: 100%;
      }
      .pub-hub-core {
        border-radius: 1.15rem;
        border: 1px solid rgba(148, 163, 184, 0.35);
        background: rgba(255, 255, 255, 0.97);
        box-shadow:
          0 1px 2px rgba(1, 35, 96, 0.04),
          0 14px 32px -16px rgba(1, 35, 96, 0.28);
        backdrop-filter: blur(8px);
      }
      .dark .pub-hub-core {
        border-color: rgba(255, 255, 255, 0.14);
        background: rgba(21, 32, 51, 0.96);
        box-shadow:
          0 1px 2px rgba(0, 0, 0, 0.2),
          0 14px 32px -16px rgba(0, 0, 0, 0.55);
        color: #eef3fb;
      }
      .pub-hub-side {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        height: min(78%, 18.5rem);
        width: 3.35rem;
        z-index: 20;
      }
      .pub-hub-side-l { left: 0.2rem; }
      .pub-hub-side-r { right: 0.2rem; }
      .pub-hub-node {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.2rem;
        width: 100%;
        text-decoration: none;
        opacity: 0;
        transition: transform 180ms ease;
      }
      .pub-hub-node-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.15rem;
        height: 2.15rem;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.95);
        background: #fff;
        color: var(--pub-brand);
        box-shadow:
          0 1px 2px rgba(1, 35, 96, 0.06),
          0 8px 18px -8px rgba(1, 35, 96, 0.32);
        transition: box-shadow 180ms ease, transform 180ms ease;
      }
      .dark .pub-hub-node-icon {
        border-color: rgba(255, 255, 255, 0.16);
        background: #152033;
        box-shadow:
          0 1px 2px rgba(0, 0, 0, 0.25),
          0 8px 18px -8px rgba(0, 0, 0, 0.5);
      }
      .pub-hub-node-label {
        max-width: 3.3rem;
        font-size: 9px;
        font-weight: 700;
        line-height: 1.1;
        letter-spacing: -0.01em;
        text-align: center;
        color: var(--pub-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .dark .pub-hub-node-label {
        color: #eef3fb;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
      }
      .pub-hub-node:hover {
        transform: translateY(-1px);
      }
      .pub-hub-node:hover .pub-hub-node-icon {
        box-shadow:
          0 2px 4px rgba(1, 35, 96, 0.08),
          0 12px 22px -8px rgba(1, 35, 96, 0.38);
      }
      .dark .pub-hub-node:hover .pub-hub-node-icon {
        box-shadow:
          0 2px 4px rgba(0, 0, 0, 0.3),
          0 12px 22px -8px rgba(0, 0, 0, 0.55);
      }
      .pub-hub-node-active .pub-hub-node-icon {
        outline: 2px solid var(--pub-gold);
        outline-offset: 1px;
      }
      .pub-menu-modal[data-state="open"] .pub-hub-node,
      .pub-menu-modal[data-open] .pub-hub-node,
      .pub-menu-modal[data-open="true"] .pub-hub-node {
        animation: pub-hub-node-in 400ms cubic-bezier(0.22, 1, 0.36, 1) both;
        animation-delay: calc(100ms + (var(--i, 0) * 32ms));
      }
      @keyframes pub-hub-node-in {
        from { opacity: 0; transform: scale(0.88); }
        to { opacity: 1; transform: scale(1); }
      }
      /* Bulletin Corner — crossfade deck (no blur — blur was flickering the page) */
      .pub-bulletin-stage {
        min-height: 100%;
        isolation: isolate;
      }
      .pub-bulletin-layer {
        backface-visibility: hidden;
        transform: translate3d(0, 0, 0);
        transition:
          opacity 420ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .pub-bulletin-layer[data-active="true"] {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
        pointer-events: auto;
        z-index: 2;
      }
      .pub-bulletin-layer[data-active="false"] {
        opacity: 0;
        transform: translate3d(0, 10px, 0) scale(0.985);
        pointer-events: none;
        z-index: 1;
      }
      @media (prefers-reduced-motion: reduce) {
        .pub-bulletin-layer {
          transition: none !important;
          transform: none !important;
        }
      }
      /* —— Sponsorship page —— */
      .sponsor-page {
        overflow-x: clip;
      }
      .sponsor-card-fan {
        isolation: isolate;
      }
      .sponsor-fan-card {
        height: 100%;
        transform-origin: 50% 110%;
        will-change: transform, opacity;
        transition:
          transform 700ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 500ms ease;
      }
      .sponsor-fan-card[data-pose="0"] {
        z-index: 3;
        opacity: 1;
        transform: translate(-16%, -4%) rotate(-14deg);
      }
      .sponsor-fan-card[data-pose="1"] {
        z-index: 2;
        opacity: 1;
        transform: translate(3%, 2%) rotate(3deg);
      }
      .sponsor-fan-card[data-pose="2"] {
        z-index: 1;
        opacity: 0.92;
        transform: translate(20%, 8%) rotate(14deg);
      }
      @media (max-width: 767.98px) {
        .sponsor-fan-card[data-pose="0"] {
          transform: translate(-10%, -3%) rotate(-10deg);
        }
        .sponsor-fan-card[data-pose="1"] {
          transform: translate(2%, 3%) rotate(2deg);
        }
        .sponsor-fan-card[data-pose="2"] {
          transform: translate(12%, 8%) rotate(10deg);
        }
      }
      @media (min-width: 768px) and (max-width: 1023.98px) {
        .sponsor-fan-card[data-pose="0"] {
          transform: translate(-12%, -3%) rotate(-12deg);
        }
        .sponsor-fan-card[data-pose="1"] {
          transform: translate(2%, 2%) rotate(3deg);
        }
        .sponsor-fan-card[data-pose="2"] {
          transform: translate(14%, 7%) rotate(11deg);
        }
      }
      /* Swipe exit / enter while staying tilted */
      .sponsor-fan-card[data-pose="exit"] {
        z-index: 4;
        opacity: 0;
        transform: translate(-48%, -18%) rotate(-28deg) scale(0.94);
        pointer-events: none;
      }
      .sponsor-fan-card[data-pose="enter"] {
        z-index: 0;
        opacity: 0;
        transform: translate(42%, 28%) rotate(28deg) scale(0.92);
        pointer-events: none;
      }
      .sponsor-spin-badge {
        filter: drop-shadow(0 16px 28px rgba(1, 35, 96, 0.18));
      }
      .sponsor-spin-text {
        animation: sponsor-spin 18s linear infinite;
        transform-origin: 50% 50%;
      }
      .sponsor-draw {
        stroke-dasharray: 140;
        stroke-dashoffset: 140;
        animation: sponsor-draw 900ms cubic-bezier(0.22, 1, 0.36, 1) 280ms forwards;
      }
      @keyframes sponsor-draw {
        to { stroke-dashoffset: 0; }
      }
      .sponsor-orb {
        position: relative;
        width: min(248px, 58vw);
        height: min(248px, 58vw);
        margin-inline: auto;
        isolation: isolate;
      }
      .sponsor-orb-core {
        position: absolute;
        inset: 14%;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 42% 58% 52% 48% / 48% 42% 58% 52%;
        background:
          radial-gradient(circle at 32% 28%, rgba(255,255,255,0.55), transparent 42%),
          radial-gradient(circle at 70% 70%, rgba(232,163,23,0.55), transparent 48%),
          linear-gradient(145deg, #0D357D 0%, #012360 48%, #041530 100%);
        box-shadow:
          0 28px 60px -18px rgba(1, 35, 96, 0.55),
          inset 0 -18px 40px rgba(0, 0, 0, 0.25),
          inset 0 12px 28px rgba(255, 255, 255, 0.18);
        animation: sponsor-morph 10s ease-in-out infinite;
      }
      .sponsor-orb-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 1.5px solid rgba(1, 35, 96, 0.12);
        animation: sponsor-spin 18s linear infinite;
      }
      .sponsor-orb-ring::before,
      .sponsor-orb-ring::after {
        content: "";
        position: absolute;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--pub-gold);
        box-shadow: 0 0 0 4px rgba(232, 163, 23, 0.18);
      }
      .sponsor-orb-ring::before { top: 6%; left: 48%; }
      .sponsor-orb-ring::after {
        bottom: 10%;
        right: 8%;
        background: #fff;
        box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.35);
      }
      .sponsor-orb-glow {
        position: absolute;
        inset: -18%;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(232,163,23,0.35), transparent 62%);
        filter: blur(8px);
        animation: sponsor-pulse 4.5s ease-in-out infinite;
        pointer-events: none;
      }
      .sponsor-bubble {
        position: absolute;
        z-index: 3;
        max-width: 11.5rem;
        padding: 0.7rem 0.9rem;
        border-radius: 1.15rem;
        font-size: 11.5px;
        font-weight: 600;
        line-height: 1.35;
        color: var(--pub-ink);
        background: rgba(255, 255, 255, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: 0 18px 40px -22px rgba(1, 35, 96, 0.45);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      .sponsor-bubble-b {
        background: rgba(1, 35, 96, 0.94);
        color: #fff;
        border-color: rgba(255, 255, 255, 0.08);
      }
      .sponsor-phone {
        position: relative;
        width: min(260px, 68vw);
        margin-inline: auto;
        aspect-ratio: 9 / 18.4;
        border-radius: 2.35rem;
        background: linear-gradient(160deg, #1a1d24 0%, #0b0d12 100%);
        padding: 0.55rem;
        box-shadow:
          0 40px 70px -28px rgba(1, 35, 96, 0.55),
          0 0 0 1px rgba(255, 255, 255, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.12);
        transform: rotate(-8deg) translateY(8px);
        animation: sponsor-phone-float 6.5s ease-in-out infinite;
        transform-origin: 50% 80%;
      }
      .sponsor-phone-screen {
        position: relative;
        height: 100%;
        overflow: hidden;
        border-radius: 1.9rem;
        background:
          radial-gradient(ellipse 80% 40% at 50% 0%, rgba(13, 53, 125, 0.55), transparent 60%),
          linear-gradient(180deg, #0f1a33 0%, #07101f 100%);
      }
      .sponsor-phone-notch {
        position: absolute;
        top: 0.55rem;
        left: 50%;
        z-index: 4;
        width: 38%;
        height: 1.05rem;
        transform: translateX(-50%);
        border-radius: 999px;
        background: #05070c;
      }
      .sponsor-wave {
        display: flex;
        align-items: flex-end;
        gap: 3px;
        height: 28px;
      }
      .sponsor-wave span {
        width: 3px;
        border-radius: 999px;
        background: var(--pub-gold);
        animation: sponsor-wave 1.1s ease-in-out infinite;
      }
      .sponsor-wave span:nth-child(1) { height: 35%; animation-delay: 0ms; }
      .sponsor-wave span:nth-child(2) { height: 70%; animation-delay: 80ms; }
      .sponsor-wave span:nth-child(3) { height: 100%; animation-delay: 160ms; }
      .sponsor-wave span:nth-child(4) { height: 55%; animation-delay: 240ms; }
      .sponsor-wave span:nth-child(5) { height: 85%; animation-delay: 320ms; }
      .sponsor-wave span:nth-child(6) { height: 45%; animation-delay: 400ms; }
      .sponsor-wave span:nth-child(7) { height: 65%; animation-delay: 480ms; }
      .sponsor-stat {
        position: relative;
        overflow: hidden;
        transition:
          transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 420ms ease,
          border-color 320ms ease;
      }
      .sponsor-stat:hover {
        transform: translateY(-6px);
        box-shadow: 0 28px 50px -30px rgba(1, 35, 96, 0.4);
      }
      .sponsor-stat-active {
        box-shadow: 0 22px 48px -28px rgba(1, 35, 96, 0.35);
      }
      .sponsor-stat-active::after {
        content: "";
        position: absolute;
        left: 12%;
        right: 12%;
        bottom: 0;
        height: 4px;
        border-radius: 999px 999px 0 0;
        background: linear-gradient(90deg, var(--pub-gold), #f0c14d);
      }
      .sponsor-marquee {
        display: flex;
        width: max-content;
        gap: 2.5rem;
        animation: sponsor-marquee 28s linear infinite;
      }
      .sponsor-marquee:hover { animation-play-state: paused; }
      .sponsor-pkg {
        transition:
          transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 420ms ease,
          border-color 320ms ease;
      }
      .sponsor-pkg:hover {
        transform: translateY(-5px) scale(1.01);
        box-shadow: 0 28px 54px -30px rgba(1, 35, 96, 0.42);
      }
      .sponsor-pkg-selected {
        border-color: rgba(232, 163, 23, 0.55) !important;
        box-shadow: 0 0 0 3px rgba(232, 163, 23, 0.18), 0 22px 44px -28px rgba(1, 35, 96, 0.35);
      }
      .sponsor-shimmer {
        position: relative;
        overflow: hidden;
      }
      .sponsor-shimmer::before {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          105deg,
          transparent 40%,
          rgba(255, 255, 255, 0.35) 48%,
          transparent 56%
        );
        transform: translateX(-120%);
        animation: sponsor-shimmer 4.5s ease-in-out infinite;
        pointer-events: none;
      }
      @keyframes sponsor-morph {
        0%, 100% { border-radius: 42% 58% 52% 48% / 48% 42% 58% 52%; transform: rotate(0deg) scale(1); }
        50% { border-radius: 54% 46% 48% 52% / 44% 56% 44% 56%; transform: rotate(4deg) scale(1.035); }
      }
      @keyframes sponsor-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes sponsor-pulse {
        0%, 100% { opacity: 0.55; transform: scale(0.96); }
        50% { opacity: 1; transform: scale(1.06); }
      }
      @keyframes sponsor-phone-float {
        0%, 100% { transform: rotate(-8deg) translateY(8px); }
        50% { transform: rotate(-5deg) translateY(-10px); }
      }
      @keyframes sponsor-wave {
        0%, 100% { transform: scaleY(0.55); opacity: 0.65; }
        50% { transform: scaleY(1); opacity: 1; }
      }
      @keyframes sponsor-marquee {
        from { transform: translateX(0); }
        to { transform: translateX(-50%); }
      }
      @keyframes sponsor-shimmer {
        0%, 55% { transform: translateX(-120%); }
        100% { transform: translateX(120%); }
      }
      @media (prefers-reduced-motion: reduce) {
        .pub-rise, .pub-soft, .pub-float, .pub-float-b, .pub-float-c, .pub-bounce, .pub-bounce-b, .pub-bounce-in, .pub-tilt-float, .pub-underline::after, .pub-dash, .laps-meet-pill {
          animation: none !important;
        }
        .pub-soft-card:hover { transform: none; box-shadow: none; }
        .pub-soft-lift:hover { transform: none; box-shadow: none; }
        .laps-chat-bubble:hover { transform: none; }
        .pub-menu-modal,
        .pub-menu-modal[data-state="open"] .pub-menu-link,
        .pub-menu-modal[data-open] .pub-menu-link,
        .pub-menu-modal[data-state="open"] .pub-hub-node,
        .pub-menu-modal[data-open] .pub-hub-node,
        .pub-bulletin-layer {
          animation: none !important;
        }
        .pub-hub-node { opacity: 1 !important; }
        .pub-menu-modal[data-slot="dialog-content"] {
          opacity: 1 !important;
          transform: translate(-50%, -50%) scale(1) !important;
        }
        .pub-underline::after { transform: rotate(-1.2deg) scaleX(1); opacity: 0.9; }
        .pub-card:hover, .group:hover .pub-arrow, .pub-pill-cta:hover { transform: none; }
        .sponsor-orb-core,
        .sponsor-orb-ring,
        .sponsor-orb-glow,
        .sponsor-phone,
        .sponsor-wave span,
        .sponsor-marquee,
        .sponsor-shimmer::before,
        .sponsor-spin-text,
        .sponsor-draw {
          animation: none !important;
        }
        .sponsor-phone { transform: rotate(-6deg); }
        .sponsor-stat:hover,
        .sponsor-pkg:hover { transform: none; }
        .sponsor-fan-card { transition: none !important; }
      }
    `}</style>
  );
}
