"use client";
import { useEffect, useRef } from "react";

// Fades children up when they scroll into view. Stagger with `delay` (ms).
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
          // once the entrance has played, drop the delay so hover effects feel instant
          setTimeout(() => {
            el.style.transitionDelay = "0ms";
            el.classList.add("done");
          }, 1500 + delay);
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}
