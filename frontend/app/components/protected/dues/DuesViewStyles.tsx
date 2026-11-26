export function DuesViewStyles() {
  return (
    <style>{`
        .dues-view-stage {
          animation: dues-stage-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .dues-view-item {
          animation: dues-item-in 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes dues-stage-in {
          from { opacity: 0; transform: translateY(10px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes dues-item-in {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .dues-view-stage,
          .dues-view-item {
            animation: none !important;
          }
        }
      `}</style>
  );
}