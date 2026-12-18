"use client";
import { useEffect, useRef } from "react";
import Typed from "./Typed";

// Hero with a mouse-reactive ghost word behind the cut-out portrait.
// The word drifts opposite to the cursor and lights up under it. Pure CSS vars:
// no re-renders. Disabled on touch screens and when motion is reduced.
// Splits text into letters so each can react to the cursor.
function Letters({ text }) {
  return [...text].map((c, i) => (
    <span key={i} className="lt" data-lt aria-hidden="true">{c}</span>
  ));
}

export default function GhostHero({ profile, links }) {
  const root = useRef(null);
  const ghost = useRef(null);

  useEffect(() => {
    const el = root.current;
    const g = ghost.current;
    if (!el || !g) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!matchMedia("(hover: hover)").matches) return;

    const letters = [...el.querySelectorAll("[data-lt]")];
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5; // -0.5..0.5
        const py = (e.clientY - r.top) / r.height - 0.5;
        const gr = g.getBoundingClientRect();
        el.style.setProperty("--px", px.toFixed(3));
        el.style.setProperty("--py", py.toFixed(3));
        g.style.setProperty("--mx", `${e.clientX - gr.left}px`);
        g.style.setProperty("--my", `${e.clientY - gr.top}px`);
        el.style.setProperty("--lit", "1");
        el.style.setProperty("--cx", `${e.clientX - r.left}px`);
        el.style.setProperty("--cy", `${e.clientY - r.top}px`);
        // letters of the name lift and warm up as the cursor passes close
        for (const l of letters) {
          const lr = l.getBoundingClientRect();
          const cx = lr.left + lr.width / 2;
          const cy = lr.top + lr.height / 2 + (l._ty || 0);
          const k = Math.max(0, 1 - Math.hypot(e.clientX - cx, e.clientY - cy) / 240);
          l._ty = -k * k * 30;
          l.style.translate = `0 ${l._ty.toFixed(1)}px`;
          l.style.setProperty("--k", k.toFixed(2));
        }
      });
    };
    const leave = () => {
      for (const l of letters) { l._ty = 0; l.style.translate = "0 0"; l.style.setProperty("--k", "0"); }
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
      el.style.setProperty("--lit", "0");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const [first, ...rest] = profile.name.split(" ");

  return (
    <main id="top" className="gh" ref={root}>
      <div className="gh__glow" aria-hidden="true" />
      <div className="gh__ghost" ref={ghost} data-speed="0.28" aria-hidden="true">
        {profile.ghostWord}
      </div>

      <div className="gh__spot" aria-hidden="true" />
      {profile.photo && (
        <div className="gh__photo rise" data-speed="0.1" style={{ "--d": "150ms", "--ratio": profile.photoRatio }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="gh__img" src={profile.photo} alt={profile.name} draggable="false" />
        </div>
      )}
      <div className="gh__fade" aria-hidden="true" />

      <div className="gh__copy">
        <span className="status rise" style={{ "--d": "0ms" }}>
          <span className="status__dot" aria-hidden="true" />
          {profile.status}
        </span>
        <p className="gh__hi rise" style={{ "--d": "60ms" }}>Hi, I&apos;m {profile.prefix}</p>
        <h1 className="gh__name rise" style={{ "--d": "120ms" }} aria-label={profile.name}>
          <span className="gh__first"><Letters text={first} /></span>
          <br />
          <span><Letters text={rest.join(" ")} /></span>
        </h1>
        <p className="role rise" style={{ "--d": "200ms" }}>
          <Typed words={profile.roles} />
        </p>
        <p className="bio rise" style={{ "--d": "260ms" }}>{profile.bio}</p>
        <div className="hero__cta rise" style={{ "--d": "330ms" }}>
          <a className="btn btn--solid" href="#procedures">
            View procedures <i>→</i>
          </a>
          <a className="btn" href="#resume">
            Resume <i>↓</i>
          </a>
        </div>
        {links.length > 0 && (
          <nav className="links rise" style={{ "--d": "400ms" }} aria-label="Social links">
            {links.map((l) => (
              <a key={l.label} className="link" href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {l.label}
                <span className="link__arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
        )}
      </div>

      <div className="gh__tags rise" style={{ "--d": "300ms" }}>
        <span className="gh__tag1">{profile.tagTop}</span>
        <span className="gh__tag2">
          {profile.tagline[0]}
          <br />
          <span className="x">×</span> {profile.tagline[1]}
        </span>
      </div>

      <a href="#about" className="scrollcue" aria-label="Scroll to about">
        <span />
      </a>
    </main>
  );
}
