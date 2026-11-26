export default function ElectionStyles() {
  return (
    <style>{`
      .election-rise {
        animation: election-rise-in 480ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .election-expand {
        animation: election-expand-in 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes election-rise-in {
        from { opacity: 0; transform: translateY(12px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes election-expand-in {
        from { opacity: 0; transform: translateY(-6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @media (prefers-reduced-motion: reduce) {
        .election-rise,
        .election-expand {
          animation: none !important;
        }
      }
    `}</style>
  );
}
