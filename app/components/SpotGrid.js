"use client";

// Cursor-follow glow + gentle 3D tilt for any child with class "card".
// Pure CSS vars set on the hovered card, so there are no React re-renders.
let last = null;
const reset = (c) => {
  c.style.setProperty("--rx", "0deg");
  c.style.setProperty("--ry", "0deg");
};

export function spot(e) {
  const card = e.target.closest?.(".card");
  if (last && last !== card) reset(last);
  last = card || null;
  if (!card) return;
  const r = card.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  card.style.setProperty("--mx", `${x}px`);
  card.style.setProperty("--my", `${y}px`);
  card.style.setProperty("--ry", `${((x / r.width - 0.5) * 9).toFixed(2)}deg`);
  card.style.setProperty("--rx", `${(-(y / r.height - 0.5) * 9).toFixed(2)}deg`);
}

export function unspot() {
  if (last) reset(last);
  last = null;
}

export default function SpotGrid({ className = "", children }) {
  return (
    <div className={className} onMouseMove={spot} onMouseLeave={unspot}>
      {children}
    </div>
  );
}
