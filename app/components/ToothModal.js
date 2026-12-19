"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TEETH, PROCEDURE_INFO } from "../data";

// Pop-up 3D tooth. Opens when a tooth is clicked on the chart.
// Drag to turn the tooth; use the tabs to switch between tooth types.
// The tooth is built from code (no model files) and three.js is only loaded when the pop-up opens.

const SPEC = {
  M: { sx: 1, sy: 0.95, sz: 0.95, cusps: [[0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]], cH: 0.2, cS: 0.2, groove: 0.12, roots: [[-0.5, 0.3, -0.85, 0.45, 0.4], [0.5, 0.3, 0.85, 0.45, 0.4], [0, -0.45, 0, -0.6, 0.36]], rootLen: 1.5, tip: 0.06 },
  P: { sx: 0.72, sy: 0.95, sz: 0.78, cusps: [[0.42, 0], [-0.42, 0]], cH: 0.24, cS: 0.22, groove: 0.1, roots: [[0, 0, 0, 0, 0.45]], rootLen: 1.9, tip: 0.07, flat: 0.8 },
  C: { sx: 0.66, sy: 1.1, sz: 0.72, cusps: [[0, 0]], cH: 0.5, cS: 0.22, groove: 0, roots: [[0, 0, 0, 0, 0.5]], rootLen: 2.1, tip: 0.07 },
  I: { sx: 0.82, sy: 1.05, sz: 0.46, cusps: [], cH: 0, cS: 0.2, groove: 0, chisel: true, roots: [[0, 0, 0, 0, 0.42]], rootLen: 1.9, tip: 0.07, flat: 0.8 },
};

const gauss = (x, z, cx, cz, s) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / s);
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function crownGeometry(THREE, sp) {
  const g = new THREE.SphereGeometry(1, 128, 96);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  const pw = (w, b) => Math.sign(w) * Math.abs(w) ** b;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    let { x, y, z } = v;
    x = pw(x, 0.8);
    z = pw(z, 0.8);
    y = y > 0 ? pw(y, 0.75) : y;
    const top = smooth(-0.1, 0.6, y);
    let f = 1;
    sp.cusps.forEach(([cx, cz]) => (f += sp.cH * gauss(x, z, cx, cz, sp.cS) * top));
    if (sp.groove) {
      if (sp.cusps.length > 2) {
        f -= sp.groove * Math.exp(-(x * x) / 0.012) * top * smooth(0.3, 0.9, y);
        f -= sp.groove * Math.exp(-(z * z) / 0.012) * top * smooth(0.3, 0.9, y);
      } else if (sp.cusps.length === 2) {
        f -= sp.groove * Math.exp(-(x * x) / 0.02) * top;
      }
    }
    let px = x * f * sp.sx;
    let py = y * f * sp.sy;
    let pz = z * f * sp.sz;
    if (sp.chisel && y > 0.55) py = 0.55 * sp.sy + (y - 0.55) * sp.sy * 0.35;
    if (sp.chisel) pz *= 1 - 0.35 * smooth(0.2, 1, y);
    const m = 1 - 0.48 * smooth(0, -1, y); // narrow towards the neck
    px *= m;
    pz *= m;
    if (y < -0.55) py = -0.55 * sp.sy + (py + 0.55 * sp.sy) * 0.55;
    pos.setXYZ(i, px, py, pz);
  }
  g.computeVertexNormals();
  return g;
}

function rootGeometry(THREE, r, sp) {
  const [x0, z0, x1, z1, rad] = r;
  const g = new THREE.CylinderGeometry(1, 1, 1, 40, 48, false);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  const top = -0.3 * sp.sy;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = 1 - (v.y + 0.5); // 0 at the neck, 1 at the tip
    const a = Math.atan2(v.z, v.x);
    const on = Math.hypot(v.x, v.z) > 0 ? 1 : 0;
    const d = (rad * (1 - t) ** 0.8 + sp.tip * t) * on;
    const k = t ** 1.4;
    const cx = x0 * (1 - k) + x1 * k * 0.75;
    const cz = z0 * (1 - k) + z1 * k * 0.75;
    pos.setXYZ(i, cx + Math.cos(a) * d, top - t * sp.rootLen, cz + Math.sin(a) * d * (sp.flat || 1));
  }
  g.computeVertexNormals();
  return g;
}

function buildTooth(THREE, kind) {
  const sp = SPEC[kind];
  const group = new THREE.Group();
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0xf4f1e4, roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color(0xfffadc), envMapIntensity: 1.15 });
  const root = new THREE.MeshPhysicalMaterial({ color: 0xe6d2b0, roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.25, envMapIntensity: 0.9 });
  group.add(new THREE.Mesh(crownGeometry(THREE, sp), enamel));
  sp.roots.forEach((r) => group.add(new THREE.Mesh(rootGeometry(THREE, r, sp), root)));
  return group;
}

export default function ToothModal({ kind, num, onClose, onKind }) {
  const stageRef = useRef(null);
  const apiRef = useRef(null);
  const closeRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [chip, setChip] = useState(null);
  const kindRef = useRef(kind);
  kindRef.current = kind;
  const info = TEETH[kind];

  // three.js scene (created once when the pop-up opens)
  useEffect(() => {
    let dead = false;
    let raf = 0;
    let cleanup = () => {};
    (async () => {
      const THREE = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      const el = stageRef.current;
      if (dead || !el) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return; // no WebGL: the pop-up still shows the treatments
      }
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
      const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
      cam.position.set(0, 0.2, 8.4);
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(3, 4, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x8fb4ff, 1.1);
      rim.position.set(-4, 2, -3);
      scene.add(rim);

      const s = { holder: null, ry: 0.5, rx: 0.12, base: 1, drag: false, lx: 0, ly: 0, auto: true, t0: 0, born: performance.now() };

      const show = (k) => {
        if (s.holder) {
          scene.remove(s.holder);
          s.holder.traverse((o) => {
            if (o.isMesh) {
              o.geometry.dispose();
              o.material.dispose();
            }
          });
        }
        const tooth = buildTooth(THREE, k);
        const box = new THREE.Box3().setFromObject(tooth);
        const c = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        tooth.position.sub(c);
        const holder = new THREE.Group();
        holder.add(tooth);
        s.base = 3.3 / Math.max(size.y, size.x * 1.5);
        holder.scale.setScalar(s.base);
        scene.add(holder);
        s.holder = holder;
        s.t0 = performance.now(); // restart the little pop-in
      };

      const resize = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        renderer.setSize(w, h);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      const cv = renderer.domElement;
      const down = (e) => {
        s.drag = true;
        s.auto = false;
        s.lx = e.clientX;
        s.ly = e.clientY;
        cv.setPointerCapture(e.pointerId);
      };
      const up = () => (s.drag = false);
      const move = (e) => {
        if (!s.drag) return;
        s.ry += (e.clientX - s.lx) * 0.01;
        s.rx = Math.max(-0.6, Math.min(0.6, s.rx + (e.clientY - s.ly) * 0.006));
        s.lx = e.clientX;
        s.ly = e.clientY;
      };
      cv.addEventListener("pointerdown", down);
      cv.addEventListener("pointerup", up);
      cv.addEventListener("pointercancel", up);
      cv.addEventListener("pointermove", move);

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const loop = (t) => {
        if (s.holder) {
          if (s.auto && !reduce) s.ry = 0.5 + Math.sin(t / 1800) * 0.45;
          const p = Math.min(1, (t - s.t0) / 550);
          const pop = 1 - (1 - p) ** 3; // ease-out
          s.holder.rotation.y = s.ry + (1 - pop) * 1.6;
          s.holder.rotation.x = s.rx;
          s.holder.position.y = (reduce ? 0 : Math.sin(t / 1200) * 0.04) - (1 - pop) * 0.5;
          s.holder.scale.setScalar(s.base * (0.6 + 0.4 * pop));
        }
        renderer.render(scene, cam);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      apiRef.current = { show };
      setReady(true);
      show(kindRef.current);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        cv.removeEventListener("pointerdown", down);
        cv.removeEventListener("pointerup", up);
        cv.removeEventListener("pointercancel", up);
        cv.removeEventListener("pointermove", move);
        if (s.holder) s.holder.traverse((o) => o.isMesh && (o.geometry.dispose(), o.material.dispose()));
        scene.environment?.dispose();
        pmrem.dispose();
        renderer.dispose();
        cv.remove();
        apiRef.current = null;
      };
    })();
    return () => {
      dead = true;
      cleanup();
    };
  }, []);

  // switch tooth when a tab is chosen
  useEffect(() => {
    apiRef.current?.show(kind);
  }, [kind, ready]);

  // close with Esc, lock page scroll, focus the close button
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // rendered on <body>: a transformed ancestor (the scroll-reveal wrapper) would otherwise trap "fixed" inside the section
  return createPortal(
    <div className="tm-back" onClick={onClose} data-lenis-prevent>
      <div className="tm" role="dialog" aria-modal="true" aria-label={`${info.n} 3D view`} onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} className="tm-x" onClick={onClose} aria-label="Close 3D view">
          ×
        </button>
        <div className="tm-stage" ref={stageRef}>
          <div className="tm-hint">Drag to rotate</div>
        </div>
        <div className="tm-side">
          <div className="tm-tabs" role="tablist" aria-label="Tooth type">
            {Object.keys(TEETH).reverse().map((k) => (
              <button key={k} role="tab" aria-selected={k === kind} className={k === kind ? "on" : ""} onClick={() => onKind(k)}>
                {TEETH[k].n}
              </button>
            ))}
          </div>
          <h3>{info.n}</h3>
          {num && <small>Tooth {num} (FDI notation)</small>}
          <ul onPointerLeave={() => setChip(null)}>
            {info.p.map((x) => (
              <li key={x} tabIndex={0} onPointerEnter={() => setChip(x)} onFocus={() => setChip(x)} onBlur={() => setChip(null)}>
                {x}
              </li>
            ))}
          </ul>
          <p className="tm-note" aria-live="polite">
            {chip && PROCEDURE_INFO[chip] ? PROCEDURE_INFO[chip] : "Hover a treatment to see what it involves."}
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
