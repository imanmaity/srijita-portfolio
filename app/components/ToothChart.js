"use client";
import { useEffect, useRef, useState } from "react";
import { TEETH, PROCEDURE_INFO } from "../data";
import ToothModal from "./ToothModal";

// Interactive FDI tooth chart drawn as two dental arches seen from above (chewing surface).
// Hover or focus a tooth to preview its treatments, click to open it as a 3D tooth.
// Hover or focus a treatment to read what it involves.

const ORDER = "MMMPPCII"; // back → centre
const W = [30, 34, 36, 24, 24, 26, 22, 28];
const DEP = { M: 34, P: 26, C: 24, I: 16 };
const UP = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LO = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
const r1 = (n) => Math.round(n * 10) / 10;

// Lays the 16 teeth of one jaw along a horseshoe curve.
function buildArch(cx, cy, nums, label) {
  const A = 125, B = 118, S = 36, NS = 60, NE = 480;
  const P = [];
  for (let j = 0; j <= NS; j++) P.push([cx - A, cy + S - (S * j) / NS]);
  for (let j = 1; j <= NE; j++) {
    const f = -Math.PI / 2 + (Math.PI * j) / NE;
    P.push([cx + A * Math.sin(f), cy - B * Math.cos(f)]);
  }
  for (let j = 1; j <= NS; j++) P.push([cx + A, cy + (S * j) / NS]);
  const N = P.length - 1;
  const cum = [0];
  for (let j = 1; j <= N; j++) cum.push(cum[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]));
  const ws = [...W, ...W.slice().reverse()];
  const sc = cum[N] / ws.reduce((a, b) => a + b, 0);
  const at = (d) => {
    let j = 1;
    while (j < N && cum[j] < d) j++;
    const t = (d - cum[j - 1]) / (cum[j] - cum[j - 1] || 1);
    return { x: P[j - 1][0] + (P[j][0] - P[j - 1][0]) * t, y: P[j - 1][1] + (P[j][1] - P[j - 1][1]) * t, ang: Math.atan2(P[j][1] - P[j - 1][1], P[j][0] - P[j - 1][0]) };
  };
  const pts = P.filter((_, i) => i % 6 === 0).map((p) => `${r1(p[0])},${r1(p[1])}`).join(" ");
  let d = 0;
  const list = nums.map((num, i) => {
    const k = ORDER[i < 8 ? i : 15 - i];
    const w = ws[i] * sc;
    const dep = DEP[k] * (k === "I" && (i === 6 || i === 9) ? 0.9 : 1);
    const p = at(d + w / 2);
    d += w;
    return { num, k, w: w - 1.6, dep, x: r1(p.x), y: r1(p.y), deg: r1((p.ang * 180) / Math.PI), tx: r1(p.x + Math.sin(p.ang) * 47), ty: r1(p.y - Math.cos(p.ang) * 47 + 4) };
  });
  return { cx, cy, label, pts, list };
}

// Wide screens: the two jaws side by side. Phones: stacked, so every tooth is twice as big to tap.
const WIDE = { box: "0 -22 880 280", arches: [buildArch(225, 170, UP, "UPPER JAW"), buildArch(655, 170, LO, "LOWER JAW")] };
const TALL = { box: "0 -22 440 560", arches: [buildArch(220, 170, UP, "UPPER JAW"), buildArch(220, 440, LO, "LOWER JAW")] };

// Chewing surface of one tooth, centred on 0,0 (cheek side is -y).
function Crown({ k, w, d }) {
  const st = { stroke: "#c4b693", strokeWidth: 0.9 };
  const ln = { fill: "none", stroke: "#b9aa86", strokeWidth: 0.9, strokeLinecap: "round", opacity: 0.8 };
  const base = (rx) => <rect className="base" x={-w / 2} y={-d / 2} width={w} height={d} rx={rx} fill="url(#tc-enm)" {...st} />;
  const cusp = (cx, cy, rx, ry, key) => <ellipse key={key} className="cusp" cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#tc-enm)" stroke="#cdbf9f" strokeWidth={0.7} />;
  if (k === "M") {
    const a = w * 0.24, b = d * 0.24;
    return (
      <>
        {base(d * 0.32)}
        {[[-a, -b], [a, -b], [-a, b], [a, b]].map(([x, y], i) => cusp(x, y, w * 0.21, d * 0.21, i))}
        <path d={`M${-w * 0.34} 0H${w * 0.34}M0 ${-d * 0.34}V${d * 0.34}`} {...ln} />
      </>
    );
  }
  if (k === "P") {
    return (
      <>
        {base(d * 0.4)}
        {cusp(0, -d * 0.2, w * 0.4, d * 0.22, "a")}
        {cusp(0, d * 0.2, w * 0.4, d * 0.22, "b")}
        <path d={`M${-w * 0.36} 0H${w * 0.36}`} {...ln} />
      </>
    );
  }
  if (k === "C") {
    return (
      <>
        <path className="base" fill="url(#tc-enm)" {...st} d={`M${-w / 2} 0C${-w / 2} ${-d * 0.5} ${-w * 0.1} ${-d * 0.62} 0 ${-d * 0.62}C${w * 0.1} ${-d * 0.62} ${w / 2} ${-d * 0.5} ${w / 2} 0C${w / 2} ${d * 0.4} ${w * 0.2} ${d / 2} 0 ${d / 2}C${-w * 0.2} ${d / 2} ${-w / 2} ${d * 0.4} ${-w / 2} 0Z`} />
        <path d={`M0 ${-d * 0.5}V${d * 0.38}`} {...ln} />
      </>
    );
  }
  return (
    <>
      {base(d * 0.4)}
      <path d={`M${-w * 0.4} ${-d * 0.28}H${w * 0.4}`} {...ln} />
    </>
  );
}

export default function ToothChart() {
  const [sel, setSel] = useState({ k: "M", num: 16 }); // pinned tooth
  const [hov, setHov] = useState(null); // tooth being previewed
  const [chip, setChip] = useState(null); // treatment being explained
  const [view, setView] = useState(null); // tooth shown in the 3D pop-up
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const layout = narrow ? TALL : WIDE;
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
        <svg viewBox={layout.box} role="group" aria-label="Interactive dental arch chart">
          <defs>
            <linearGradient id="tc-pal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7c3a49" stopOpacity=".55" />
              <stop offset="1" stopColor="#7c3a49" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="tc-enm" cx=".35" cy=".3" r=".95">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset=".6" stopColor="#f3ecdb" />
              <stop offset="1" stopColor="#d8cbab" />
            </radialGradient>
            <radialGradient id="tc-enm-on" cx=".35" cy=".3" r=".95">
              <stop offset="0" style={{ stopColor: "var(--on1)" }} />
              <stop offset=".6" style={{ stopColor: "var(--on2)" }} />
              <stop offset="1" style={{ stopColor: "var(--on3)" }} />
            </radialGradient>
          </defs>

          {layout.arches.map((arch) => (
            <g key={arch.label}>
              <polygon points={arch.pts} fill="url(#tc-pal)" />
              <polyline points={arch.pts} fill="none" stroke="#7a3441" strokeWidth="76" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={arch.pts} fill="none" stroke="#cf6470" strokeWidth="72" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={arch.pts} fill="none" stroke="#e6898c" strokeWidth="40" strokeLinecap="round" strokeLinejoin="round" opacity=".22" />
              <text className="cap" x={arch.cx} y={arch.cy - 10}>{arch.label}</text>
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
                    <g className="crown" transform={`translate(${t.x} ${t.y}) rotate(${t.deg})`}>
                      <Crown k={t.k} w={t.w} d={t.dep} />
                    </g>
                    <text x={t.tx} y={t.ty}>{t.num}</text>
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
