"use client";
import { useEffect, useRef } from "react";

// 1. A soft accent glow that trails the cursor across the whole page.
// 2. Buttons and links lean slightly toward the cursor ("magnetic").
// Both are pointer-only: skipped on touch screens and when motion is reduced.
export default function CursorFX() {
  const glow = useRef(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!matchMedia("(hover: hover)").matches) return;
    const g = glow.current;
    let x = innerWidth / 2, y = innerHeight / 2, gx = x, gy = y, raf = 0, magnet = null;

    const loop = () => {
      gx += (x - gx) * 0.12;
      gy += (y - gy) * 0.12;
      g.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      raf = Math.abs(x - gx) + Math.abs(y - gy) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    const release = (m) => { if (m) m.style.translate = "0 0"; };

    const move = (e) => {
      x = e.clientX; y = e.clientY;
      g.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(loop);

      const m = e.target.closest?.(".btn, .link, .icon-btn, .mark");
      if (m !== magnet) { release(magnet); magnet = m; }
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        m.style.translate = `${(dx * 0.22).toFixed(1)}px ${(dy * 0.3).toFixed(1)}px`;
      }
    };
    const out = () => { g.style.opacity = "0"; release(magnet); magnet = null; };

    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", out);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div className="cfx" ref={glow} aria-hidden="true" />;
}
