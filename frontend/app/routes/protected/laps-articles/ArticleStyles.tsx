export default function ArticleStyles() {
  return (
    <style>{`
      .article-rise {
        animation: article-rise-in 560ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .article-rise-d1 { animation-delay: 50ms; }
      .article-rise-d2 { animation-delay: 100ms; }
      .article-rise-d3 { animation-delay: 150ms; }
      .article-rise-d4 { animation-delay: 200ms; }

      .article-card {
        transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 240ms ease;
      }
      .article-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 18px 40px -24px rgba(1, 35, 96, 0.35);
      }

      .article-feature-in {
        animation: article-feature-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      @keyframes article-rise-in {
        from { opacity: 0; transform: translateY(12px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes article-feature-in {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @media (prefers-reduced-motion: reduce) {
        .article-rise,
        .article-feature-in {
          animation: none !important;
        }
        .article-card:hover {
          transform: none !important;
        }
      }
    `}</style>
  );
}
