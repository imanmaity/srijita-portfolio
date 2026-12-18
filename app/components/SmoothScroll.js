"use client";
import { useEffect } from "react";

// Seamless, inertial scrolling with no libraries.
// The wheel moves a *target*; the page glides to it every frame (frame-rate independent).
// Touch screens keep native scrolling. Keyboard, scrollbar drag and anchor links stay in sync.
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!matchMedia("(hover: hover)").matches) return; // touch = native momentum scroll

    const root = document.documentElement;
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    const max = () => Math.max(0, root.scrollHeight - innerHeight);
    const clamp = (v) => Math.max(0, Math.min(max(), v));
    let target = scrollY, current = scrollY, raf = 0, last = 0, running = false;

    const tick = (t) => {
      const dt = Math.min(64, t - (last || t));
      last = t;
      const k = 1 - Math.pow(1 - 0.115, dt / 16.67); // ~11% of the gap per 60fps frame
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.4) current = target;
      scrollTo(0, current);
      if (current === target) { running = false; last = 0; raf = 0; return; }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!running) { running = true; last = 0; raf = requestAnimationFrame(tick); }
    };

    const onWheel = (e) => {
      if (e.ctrlKey || e.defaultPrevented) return; // pinch / browser zoom
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // horizontal gesture
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1;
      target = clamp(target + e.deltaY * unit);
      start();
    };
    // someone scrolled by keyboard / scrollbar / find-in-page: adopt that position
    const onScroll = () => {
      if (!running) { target = current = scrollY; }
    };
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute("href").slice(1);
      const el = id ? document.getElementById(id) : null;
      if (id && !el) return;
      e.preventDefault();
      target = clamp(el ? el.getBoundingClientRect().top + scrollY - 72 : 0);
      history.replaceState(null, "", id ? `#${id}` : location.pathname);
      start();
    };
    const onResize = () => { target = clamp(target); };

    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    document.addEventListener("click", onClick);
    return () => {
      removeEventListener("wheel", onWheel);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
      root.style.scrollBehavior = prevBehavior;
    };
  }, []);
  return null;
}
