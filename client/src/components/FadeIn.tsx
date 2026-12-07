import { useEffect, useRef, type ReactNode } from "react";

export default function FadeIn({ children, className, delay = 0 }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el?.animate || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      animation = el.animate(
        [{ opacity: 0.65, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
        { duration: 400, delay, easing: "ease-out" }
      );
    });
    observer.observe(el);
    return () => { observer.disconnect(); animation?.cancel(); };
  }, [delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
