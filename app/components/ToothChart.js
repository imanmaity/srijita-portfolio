"use client";
import { useRef, useState } from "react";
import { TEETH, PROCEDURE_INFO } from "../data";
import ToothModal from "./ToothModal";

// Interactive FDI tooth chart drawn as two dental arches (front view).
// Hover or focus a tooth to preview its treatments, click to pin it.
// Hover or focus a treatment to read what it involves.

const UP = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LO = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
const KIND = "IICPPMMM"; // centre → back
const W = [40, 32, 34, 30, 29, 31, 28, 23];
const H = [64, 56, 56, 48, 46, 40, 38, 34];
const S = 1.45;
const CX = 420;
const f = (n) => n.toFixed(1);

function toothPath(k, w, h) {
  const tw = w * 0.39;
  const L = `M${-tw} 0C${-w * 0.55} ${h * 0.3} ${-w * 0.52} ${h * 0.75} ${-w * 0.46} ${h * 0.9}`;
  const R = `C${w * 0.52} ${h * 0.75} ${w * 0.55} ${h * 0.3} ${tw} 0Z`;
  const edge = {
    I: `Q${-w * 0.4} ${h} ${-w * 0.28} ${h}L${w * 0.28} ${h}Q${w * 0.4} ${h} ${w * 0.46} ${h * 0.9}`,
    C: `Q${-w * 0.34} ${h} ${-w * 0.12} ${h * 1.03}Q0 ${h * 1.07} ${w * 0.12} ${h * 1.03}Q${w * 0.34} ${h} ${w * 0.46} ${h * 0.9}`,
    P: `Q${-w * 0.4} ${h} ${-w * 0.22} ${h * 0.97}Q${-w * 0.1} ${h * 0.9} 0 ${h * 0.96}Q${w * 0.1} ${h * 0.9} ${w * 0.22} ${h * 0.97}Q${w * 0.4} ${h} ${w * 0.46} ${h * 0.9}`,
    M: `Q${-w * 0.4} ${h} ${-w * 0.28} ${h * 0.97}Q${-w * 0.18} ${h * 0.9} ${-w * 0.08} ${h * 0.97}Q${w * 0.04} ${h * 1.02} ${w * 0.14} ${h * 0.95}Q${w * 0.26} ${h * 0.9} ${w * 0.32} ${h * 0.97}Q${w * 0.44} ${h} ${w * 0.46} ${h * 0.9}`,
  }[k];
  return L + edge + R;
}

// Builds the gum shape and tooth positions for one jaw.
// Y0 = gum line at the midline, k = how much the jaw curves up at the back,
// d = +1 for the upper jaw (teeth hang down), -1 for the lower jaw (teeth point up), hs = height scale.
function buildArch(nums, Y0, k, d, hs) {
  const wg = (x) => Y0 - k * (x - CX) * (x - CX);
  const dg = (x) => -2 * k * (x - CX);
  const P = (x, o) => [x, wg(x) + d * o];
  const pt = (x, o) => {
    const [a, b] = P(CX + x, o);
    return `${f(a)} ${f(b)}`;
  };

  const teeth = [];
  for (const sg of [-1, 1]) {
    let edge = 0;
    for (let j = 0; j < 8; j++) {
      const w = W[j] * S;
      teeth.push({ j, sg, x: sg * (edge + w / 2), w });
      edge += w - 1.5;
    }
  }
  teeth.sort((a, b) => a.x - b.x);

  const x0 = teeth[0].x - teeth[0].w / 2;
  const x1 = teeth[15].x + teeth[15].w / 2;

  // gum with a scalloped margin around each tooth
  let gum = `M${pt(x0, 14)}`;
  teeth.forEach((t, i) => {
    const xr = i < 15 ? (t.x + t.w / 2 + teeth[i + 1].x - teeth[i + 1].w / 2) / 2 : x1;
    gum += `Q${pt(t.x, -8)} ${pt(xr, 14)}`;
  });
  gum += `Q${pt(x1 + 38, 14)} ${pt(x1 + 38, -36)}Q${pt(x1 + 38, -74)} ${pt(x1 + 10, -78)}`;
  for (let x = x1; x >= x0; x -= 14) gum += `L${pt(x, -84)}`;
  gum += `L${pt(x0 - 10, -78)}Q${pt(x0 - 38, -74)} ${pt(x0 - 38, -36)}Q${pt(x0 - 38, 14)} ${pt(x0, 14)}Z`;

  let fold = "";
  for (let x = x0 - 10; x <= x1 + 10; x += 14) fold += (fold ? "L" : "M") + pt(x, -46);

  const list = teeth.map((t) => {
    const num = nums[t.sg < 0 ? 7 - t.j : 8 + t.j];
    const k2 = KIND[t.j];
    const h = H[t.j] * S * hs;
    const [gx, gy] = P(CX + t.x, -4);
    const th = (Math.atan(d * dg(CX + t.x)) * 0.8 * 180) / Math.PI;
    const [lx, ly] = P(CX + t.x, -28);
    return {
      num,
      k: k2,
      w: t.w,
      h,
      d: toothPath(k2, t.w, h),
      transform: `translate(${f(gx)} ${f(gy)}) scale(1 ${d}) rotate(${f(th)})`,
      lx,
      ly,
    };
  });
  return { gum, fold, list };
}

const ARCHES = [buildArch(UP, 130, 0.00018, 1, 1), buildArch(LO, 366, 0.0006, -1, 0.85)];

export default function ToothChart() {
  const [sel, setSel] = useState({ k: "M", num: 16 }); // pinned tooth
  const [hov, setHov] = useState(null); // tooth being previewed
  const [chip, setChip] = useState(null); // treatment being explained
  const [view, setView] = useState(null); // tooth shown in the 3D pop-up
  const chartRef = useRef(null);
  const readRef = useRef(null);

  const cur = hov || sel;
  const info = TEETH[cur.k];

  const placeTip = (box, el, below) => {
    const c = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return {
      left: Math.max(8, Math.min(c.width - 244, r.left - c.left + r.width / 2 - 118)),
      top: below === undefined ? r.top - c.top - 10 : below ? r.bottom - c.top + 10 : r.top - c.top - 10,
      up: below === undefined ? true : !below,
      belowHalf: r.top - c.top < c.height / 2,
    };
  };

  const enterTooth = (e, k, num) => {
    const p = placeTip(chartRef.current, e.currentTarget);
    const below = p.belowHalf;
    const q = placeTip(chartRef.current, e.currentTarget, below);
    setHov({ k, num, left: q.left, top: q.top, up: q.up });
  };

  const enterChip = (e, name) => {
    if (!PROCEDURE_INFO[name]) return;
    const p = placeTip(readRef.current, e.currentTarget);
    setChip({ name, left: p.left, top: p.top });
  };

  return (
    <>
      <div className="chart" ref={chartRef}>
        {hov && (
          <div className={`tip${hov.up ? " up" : ""}`} style={{ left: hov.left, top: hov.top }} aria-hidden="true">
            <b>{TEETH[hov.k].n}</b>
            <small>Tooth {hov.num}</small>
            <ul>
              {TEETH[hov.k].p.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        )}
        <svg viewBox="0 0 840 470" role="group" aria-label="Interactive dental chart">
          <defs>
            <linearGradient id="tc-enamel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e9d3cb" />
              <stop offset=".3" stopColor="#ffffff" />
              <stop offset=".75" stopColor="#f6f6f8" />
              <stop offset="1" stopColor="#dcdde6" />
            </linearGradient>
            <linearGradient id="tc-side" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="rgba(140,105,120,.38)" />
              <stop offset=".28" stopColor="rgba(140,105,120,0)" />
              <stop offset=".72" stopColor="rgba(140,105,120,0)" />
              <stop offset="1" stopColor="rgba(140,105,120,.38)" />
            </linearGradient>
            <linearGradient id="tc-gum" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d9707a" />
              <stop offset=".55" stopColor="#ee9a9c" />
              <stop offset="1" stopColor="#f7b4b0" />
            </linearGradient>
            <filter id="tc-sh" x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#5a1424" floodOpacity=".4" />
            </filter>
          </defs>

          {ARCHES.map((arch, ai) => (
            <g key={ai}>
              <path d={arch.gum} fill="url(#tc-gum)" stroke="rgba(120,30,50,.35)" strokeWidth="1.2" />
              <path d={arch.fold} fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="3" strokeLinecap="round" />
              {arch.list.map((t) => {
                const on = sel.num === t.num;
                const pick = () => {
                  setSel({ k: t.k, num: t.num });
                  setView({ k: t.k, num: t.num });
                };
                const enter = (e) => enterTooth(e, t.k, t.num);
                return (
                  <g
                    key={t.num}
                    className={`t${on ? " on" : ""}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`${TEETH[t.k].n} ${t.num}`}
                    aria-pressed={on}
                    onPointerEnter={enter}
                    onPointerLeave={() => setHov(null)}
                    onFocus={enter}
                    onBlur={() => setHov(null)}
                    onClick={pick}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        pick();
                      }
                    }}
                  >
                    <g transform={t.transform} filter="url(#tc-sh)">
                      <path className="body" d={t.d} />
                      <path d={t.d} fill="url(#tc-side)" pointerEvents="none" />
                      <path className="tint" d={t.d} />
                      <ellipse
                        className="shine"
                        cx={-t.w * 0.15}
                        cy={t.h * 0.38}
                        rx={t.w * 0.09}
                        ry={t.h * 0.22}
                        transform={`rotate(8 ${-t.w * 0.15} ${t.h * 0.38})`}
                      />
                    </g>
                    <rect className="pill" x={t.lx - 13} y={t.ly - 9} width="26" height="18" rx="9" />
                    <text x={t.lx} y={t.ly + 4}>{t.num}</text>
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </div>

      <div className="read" ref={readRef}>
        {chip && (
          <div className="tip pr up" style={{ left: chip.left, top: chip.top }} aria-hidden="true">
            <b>{chip.name}</b>
            <p>{PROCEDURE_INFO[chip.name]}</p>
          </div>
        )}
        <div aria-live="polite">
          <h3>{info.n}</h3>
          <small>Tooth {cur.num} (FDI notation)</small>
        </div>
        <ul onPointerLeave={() => setChip(null)}>
          {info.p.map((x) => (
            <li
              key={x}
              tabIndex={0}
              aria-description={PROCEDURE_INFO[x]}
              onPointerEnter={(e) => enterChip(e, x)}
              onFocus={(e) => enterChip(e, x)}
              onBlur={() => setChip(null)}
            >
              {x}
            </li>
          ))}
        </ul>
      </div>

      {view && <ToothModal kind={view.k} num={view.num} onKind={(k) => setView({ k, num: null })} onClose={() => setView(null)} />}
    </>
  );
}
