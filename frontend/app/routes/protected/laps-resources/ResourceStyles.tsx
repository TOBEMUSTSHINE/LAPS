export default function ResourceStyles() {
  return (
    <style>{`
      .resource-rise {
        animation: resource-rise-in 560ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .resource-rise-delay-1 { animation-delay: 60ms; }
      .resource-rise-delay-2 { animation-delay: 120ms; }
      .resource-rise-delay-3 { animation-delay: 180ms; }
      .resource-rise-delay-4 { animation-delay: 240ms; }

      .resource-feature-swap {
        animation: resource-feature-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .resource-ring {
        animation: resource-ring-spin 12s linear infinite;
      }

      .resource-dot-pulse {
        animation: resource-dot-pulse 2.4s ease-in-out infinite;
      }

      .resource-list-item {
        transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 220ms ease, background-color 220ms ease;
      }
      .resource-list-item:hover {
        transform: translateX(4px);
      }
      .resource-list-item[data-active="true"] {
        transform: translateX(6px);
      }

      @keyframes resource-rise-in {
        from { opacity: 0; transform: translateY(14px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes resource-feature-in {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes resource-ring-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes resource-dot-pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.35); opacity: 0.55; }
      }

      @media (prefers-reduced-motion: reduce) {
        .resource-rise,
        .resource-feature-swap,
        .resource-ring,
        .resource-dot-pulse {
          animation: none !important;
        }
        .resource-list-item,
        .resource-list-item:hover,
        .resource-list-item[data-active="true"] {
          transform: none !important;
        }
      }
    `}</style>
  );
}
