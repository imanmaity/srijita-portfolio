"use client";
import { useEffect, useRef, useState } from "react";
import { PROFILE } from "../data";

// Appointment request form. There is no server: pressing a button opens WhatsApp or the email app
// with the patient's details already written out, so the doctor receives them directly.
// EDIT ME: the WhatsApp number (digits only, with country code).
const WHATSAPP = "919064058024";

const niceTime = (hm) => {
  const [h, m] = hm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
const niceDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const pad = (n) => String(n).padStart(2, "0");
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

const IconCal = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17" />
  </svg>
);
const IconClock = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
  </svg>
);
const Chev = ({ dir = "down" }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: dir === "up" ? "rotate(180deg)" : dir === "left" ? "rotate(90deg)" : dir === "right" ? "rotate(-90deg)" : "none" }}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

// Closes a pop-up when you click outside it or press Esc.
function usePopup() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    // on a phone, scroll so the whole pop-up is on screen
    const pop = ref.current && ref.current.querySelector(".pk__pop");
    if (pop) setTimeout(() => pop.scrollIntoView({ block: "nearest", behavior: "smooth" }), 30);
    const away = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return { open, setOpen, ref };
}

function DatePicker({ value, onChange, bad }) {
  const { open, setOpen, ref } = usePopup();
  const now = new Date();
  const start = value ? new Date(value + "T00:00:00") : now;
  const [view, setView] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const todayIso = iso(now.getFullYear(), now.getMonth(), now.getDate());

  const first = (new Date(view.y, view.m, 1).getDay() + 6) % 7; // Monday first
  const total = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const shift = (n) => setView((v) => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const atNow = view.y === now.getFullYear() && view.m === now.getMonth();
  const shown = value ? new Date(value + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).replaceAll("/", ".") : "";

  return (
    <div className={`pk${open ? " open" : ""}${bad ? " bad" : ""}`} ref={ref}>
      <button type="button" className="pk__field" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        <IconCal />
        <span className="pk__txt">
          <em>Select a day</em>
          <b className={shown ? "" : "ph"}>{shown || "DD.MM.YYYY"}</b>
        </span>
        <Chev dir={open ? "up" : "down"} />
      </button>
      {open && (
        <div className="pk__pop pk__cal" role="dialog" aria-label="Choose a date">
          <div className="pk__head">
            <b>{MONTHS[view.m]} {view.y}</b>
            <span>
              <button type="button" onClick={() => shift(-1)} disabled={atNow} aria-label="Previous month"><Chev dir="left" /></button>
              <button type="button" onClick={() => shift(1)} aria-label="Next month"><Chev dir="right" /></button>
            </span>
          </div>
          <div className="pk__days">
            {DAYS.map((d, i) => <i key={i}>{d}</i>)}
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const v = iso(view.y, view.m, d);
              const past = v < todayIso;
              return (
                <button type="button" key={i} disabled={past} className={`${v === value ? "on" : ""}${v === todayIso ? " today" : ""}`} aria-pressed={v === value} onClick={() => onChange(v)}>
                  {d}
                </button>
              );
            })}
          </div>
          <div className="pk__btns">
            <button type="button" className="pk__rm" onClick={() => { onChange(""); setOpen(false); }}>Remove</button>
            <button type="button" className="pk__ok" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

function TimePicker({ value, onChange, bad }) {
  const { open, setOpen, ref } = usePopup();
  const [h24, m] = value ? value.split(":").map(Number) : [null, null];
  const [pm, setPm] = useState(h24 !== null ? h24 >= 12 : false);
  const listRef = useRef(null);
  useEffect(() => {
    // bring the chosen time (or the morning start) into view when the list opens
    const l = listRef.current;
    const on = l && l.querySelector(".on");
    if (on) l.scrollTop = on.offsetTop - l.offsetTop - 40;
  }, [open, pm]);
  const slots = [];
  for (let h = 0; h < 12; h++) for (const mm of [0, 30]) slots.push([h, mm]);
  const label = (h, mm) => `${pad(h || 12)}:${pad(mm)}`;
  const shown = value ? `${pad(h24 % 12 || 12)}:${pad(m)} ${h24 < 12 ? "AM" : "PM"}` : "";

  return (
    <div className={`pk${open ? " open" : ""}${bad ? " bad" : ""}`} ref={ref}>
      <button type="button" className="pk__field" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <IconClock />
        <span className="pk__txt">
          <em>Select a time</em>
          <b className={shown ? "" : "ph"}>{shown || "00:00 AM"}</b>
        </span>
        <Chev dir={open ? "up" : "down"} />
      </button>
      {open && (
        <div className="pk__pop pk__time">
          <div className="pk__ampm" role="group" aria-label="AM or PM">
            {["AM", "PM"].map((x) => (
              <button type="button" key={x} className={(x === "PM") === pm ? "on" : ""} aria-pressed={(x === "PM") === pm} onClick={() => setPm(x === "PM")}>
                {x}
              </button>
            ))}
          </div>
          <div className="pk__list" ref={listRef} role="listbox" aria-label="Time">
            {slots.map(([h, mm]) => {
              const val = `${pad(h + (pm ? 12 : 0))}:${pad(mm)}`;
              return (
                <button type="button" key={val} role="option" aria-selected={val === value} className={val === value ? "on" : ""} onClick={() => { onChange(val); setOpen(false); }}>
                  {label(h, mm)} {pm ? "PM" : "AM"}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AppointmentForm() {
  const [f, setF] = useState({ name: "", phone: "", email: "", date: "", time: "", note: "" });
  const [err, setErr] = useState({});
  const [sent, setSent] = useState(null);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const check = () => {
    const e = {};
    if (!f.name.trim()) e.name = "Please enter the patient's name.";
    if (f.phone.replace(/\D/g, "").length < 10) e.phone = "Please enter a 10-digit mobile number.";
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "That email doesn't look right.";
    if (!f.date) e.date = "Please choose a preferred date.";
    if (!f.time) e.time = "Please choose a preferred time.";
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const message = () =>
    [
      `Hello Dr. Mallick, I would like to request an appointment.`,
      ``,
      `Patient name: ${f.name.trim()}`,
      `Contact number: ${f.phone.trim()}`,
      f.email.trim() && `Email: ${f.email.trim()}`,
      `Preferred date: ${niceDate(f.date)}`,
      `Preferred time: ${niceTime(f.time)}`,
      f.note.trim() && `Reason / concern: ${f.note.trim()}`,
    ]
      .filter((l) => l !== false && l !== "")
      .join("\n");

  const go = (how) => (e) => {
    e.preventDefault();
    if (!check()) return;
    const text = encodeURIComponent(message());
    const url =
      how === "wa"
        ? `https://wa.me/${WHATSAPP}?text=${text}`
        : `mailto:${PROFILE.email}?subject=${encodeURIComponent("Appointment request: " + f.name.trim())}&body=${text}`;
    window.open(url, how === "wa" ? "_blank" : "_self", "noopener");
    setSent(how);
  };

  const field = (k, label, input, hint) => (
    <label className={`af__f${err[k] ? " bad" : ""}`}>
      <span>
        {label} {hint && <em>{hint}</em>}
      </span>
      {input}
      {err[k] && <small role="alert">{err[k]}</small>}
    </label>
  );

  return (
    <form className="af" onSubmit={go("wa")} noValidate>
      <div className="af__grid">
        {field("name", "Patient's name", <input value={f.name} onChange={set("name")} autoComplete="name" placeholder="Full name" />)}
        {field("phone", "Contact number", <input value={f.phone} onChange={set("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" />)}
        {field("email", "Email", <input value={f.email} onChange={set("email")} type="email" autoComplete="email" placeholder="name@example.com" />, "(if any)")}
        <div className="af__f">
          <DatePicker value={f.date} onChange={(v) => setF((p) => ({ ...p, date: v }))} bad={!!err.date} />
          {err.date && <small role="alert">{err.date}</small>}
        </div>
        <div className="af__f">
          <TimePicker value={f.time} onChange={(v) => setF((p) => ({ ...p, time: v }))} bad={!!err.time} />
          {err.time && <small role="alert">{err.time}</small>}
        </div>
      </div>


      {field("note", "Reason for visit", <textarea value={f.note} onChange={set("note")} rows={2} placeholder="Toothache, check-up, cleaning…" />, "(optional)")}

      <div className="af__actions">
        <button type="submit" className="btn btn--solid btn--lg">
          Request on WhatsApp <i>↗</i>
        </button>
        <button type="button" className="btn btn--lg" onClick={go("mail")}>
          Send by email <i>↗</i>
        </button>
      </div>

      <p className="af__note" aria-live="polite">
        {sent
          ? "Thank you. Your request is ready to send in " + (sent === "wa" ? "WhatsApp" : "your email app") + ". Press send there, and the clinic will confirm the time with you."
          : "This is a request, not a confirmed booking. The clinic will contact you to confirm the time."}
      </p>
      <p className="af__alt">
        Prefer to call? <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
      </p>
    </form>
  );
}
