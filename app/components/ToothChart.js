"use client";
import { useState } from "react";
import { TEETH } from "../data";

// Interactive FDI tooth chart. Tap or focus a tooth to list the treatments for that tooth type.
const D = { I: [24, 32, 6], C: [25, 38, 12], P: [28, 34, 12], M: [36, 40, 10] }; // width, height, radius
const ORDER = "MMMPPCII";
const UP = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LO = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

function Tooth({ num, i, top, y, on, onPick }) {
  const k = ORDER[i < 8 ? i : 15 - i];
  const [w, h, r] = D[k];
  const x = 36 + i * 38 + (i >= 8 ? 24 : 0) + 19;
  const ct = top ? y - h : y;
  const dir = top ? -1 : 1;
  const rootY = top ? ct : ct + h;
  const pick = () => onPick(k, num);
  return (
    <g
      className={`t${on ? " on" : ""}`}
      tabIndex={0}
      role="button"
      aria-label={`${TEETH[k].n} ${num}`}
      aria-pressed={on}
      onClick={pick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick();
        }
      }}
    >
      <path className="rt" d={`M${x - w / 4} ${rootY}l-3 ${dir * 30}M${x + w / 4} ${rootY}l3 ${dir * 30}`} />
      <rect className="crown" x={x - w / 2} y={ct} width={w} height={h} rx={r} />
      <text x={x} y={top ? y + 16 : y - 6}>{num}</text>
    </g>
  );
}

export default function ToothChart() {
  const [sel, setSel] = useState({ k: "M", num: 16 });
  const info = TEETH[sel.k];
  return (
    <>
      <div className="chart">
        <svg viewBox="0 60 704 220" role="group" aria-label="Interactive dental chart">
          {UP.map((n, i) => (
            <Tooth key={n} num={n} i={i} top y={150} on={sel.num === n} onPick={(k, num) => setSel({ k, num })} />
          ))}
          {LO.map((n, i) => (
            <Tooth key={n} num={n} i={i} top={false} y={190} on={sel.num === n} onPick={(k, num) => setSel({ k, num })} />
          ))}
          <line className="mid" x1="352" x2="352" y1="70" y2="270" />
        </svg>
      </div>
      <div className="read" aria-live="polite">
        <div>
          <h3>{info.n}</h3>
          <small>Tooth {sel.num} (FDI notation)</small>
        </div>
        <ul>
          {info.p.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </>
  );
}
