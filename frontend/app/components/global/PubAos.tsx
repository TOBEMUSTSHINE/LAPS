import { useLayoutEffect, type ReactNode } from "react";
import { useLocation } from "react-router";

/**
 * Flicker-safe scroll reveal.
 * Default state is fully visible. Only below-fold nodes get `.aos-pending`
 * (hidden) in the same layout frame before paint — never a visible→hidden flash.
 */
export default function PubAos({ children }: { children: ReactNode }) {
  const location = useLocation();

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let io: IntersectionObserver | null = null;

    const reveal = (el: Element) => {
      el.classList.remove("aos-pending");
      el.classList.add("aos-animate");
    };

    const arm = () => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>("[data-aos]"),
      );

      if (reduce.matches) {
        nodes.forEach(reveal);
        document.documentElement.classList.add("pub-aos-ready");
        return;
      }

      const vh = window.innerHeight || 1;
      nodes.forEach((el) => {
        if (el.classList.contains("aos-animate")) {
          el.classList.remove("aos-pending");
          return;
        }
        const top = el.getBoundingClientRect().top;
        if (top < vh * 0.94) {
          reveal(el);
        } else {
          el.classList.add("aos-pending");
        }
      });

      document.documentElement.classList.add("pub-aos-ready");

      io?.disconnect();
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            reveal(entry.target);
            io?.unobserve(entry.target);
          }
        },
        { root: null, rootMargin: "0px 0px -4% 0px", threshold: 0.08 },
      );

      nodes.forEach((el) => {
        if (el.classList.contains("aos-pending")) io?.observe(el);
      });
    };

    arm();

    const onReduceChange = () => {
      if (!reduce.matches) return;
      document
        .querySelectorAll<HTMLElement>("[data-aos]")
        .forEach(reveal);
      io?.disconnect();
    };
    reduce.addEventListener?.("change", onReduceChange);

    return () => {
      io?.disconnect();
      reduce.removeEventListener?.("change", onReduceChange);
    };
  }, [location.pathname]);

  return children;
}
