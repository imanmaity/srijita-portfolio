"use client";
import { useEffect } from "react";

// Smooth, scroll-linked motion with no libraries.
// 1. Parallax: any element with data-speed drifts at its own pace (depth).
// 2. Hero fades and eases away as you scroll past it (--hero).
// 3. The journey timeline line draws itself as you read down it (--tl).
// Scroll position is eased (lerped) every frame so motion glides instead of jumping.
// Uses the individual `translate` property, so it never fights other transforms.
export default function ScrollFX() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hero = document.querySelector(".gh");
    const tl = document.querySelector(".timeline");
    let layers = [];
    let heroH = 1, tlTop = 0, tlH = 1;
    let current = scrollY;
    let raf = 0;

    const measure = () => {
      const sy = scrollY;
      layers = [...document.querySelectorAll("[data-speed]")].map((el) => {
        const r = (el.parentElement || el).getBoundingClientRect();
        return { el, speed: parseFloat(el.dataset.speed) || 0, center: r.top + sy + r.height / 2 };
      });
      if (hero) heroH = hero.offsetHeight || 1;
      if (tl) {
        const r = tl.getBoundingClientRect();
        tlTop = r.top + sy;
        tlH = r.height || 1;
      }
    };

    const clamp = (v) => Math.max(0, Math.min(1, v));

    const frame = () => {
      const target = scrollY;
      current += (target - current) * 0.28;
      if (Math.abs(target - current) < 0.15) current = target;
      const vh = innerHeight;

      for (const l of layers) {
        const offset = (current + vh / 2 - l.center) * l.speed;
        if (Math.abs(offset) < 2000) l.el.style.translate = `0 ${offset.toFixed(1)}px`;
      }
      if (hero) hero.style.setProperty("--hero", clamp(current / (heroH * 0.75)).toFixed(3));
      if (tl) tl.style.setProperty("--tl", clamp((current + vh * 0.62 - tlTop) / tlH).toFixed(3));

      raf = current === target ? 0 : requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    measure();
    frame();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", () => { measure(); kick(); });
    const late = setTimeout(() => { measure(); kick(); }, 1200); // after fonts / repo cards load
    return () => {
      removeEventListener("scroll", kick);
      clearTimeout(late);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
