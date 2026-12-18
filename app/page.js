import { PROFILE, ABOUT, STATS, SKILLS, MARQUEE, CERTS, JOURNEY, isReal } from "./data";
import Nav from "./components/Nav";
import Reveal from "./components/Reveal";
import Counter from "./components/Counter";
import ToothChart from "./components/ToothChart";
import GhostHero from "./components/GhostHero";
import ScrollFX from "./components/ScrollFX";
import SmoothScroll from "./components/SmoothScroll";
import CursorFX from "./components/CursorFX";
import ResumeActions from "./components/ResumeActions";

function Head({ eyebrow, title, sub }) {
  return (
    <Reveal className="head">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {sub && <p className="head__sub">{sub}</p>}
    </Reveal>
  );
}

export default function Home() {
  const links = [
    { label: "Call", href: PROFILE.phoneHref },
    { label: "Email", href: PROFILE.email ? `mailto:${PROFILE.email}` : "" },
  ].filter((l) => isReal(l.href));

  const marquee = MARQUEE;

  return (
    <>
      <Nav initials={PROFILE.initials} />

      {/* ───────────── HERO ───────────── */}
      <SmoothScroll />
      <CursorFX />
      <ScrollFX />
      <GhostHero profile={PROFILE} links={links} />

      {/* ───────────── ABOUT ───────────── */}
      <section id="about" className="section">
        <Head eyebrow="01 · About" title="Two worlds, one builder." />
        <div className="about">
          <div className="about__text">
            {ABOUT.map((p, i) => (
              <Reveal as="p" key={i} delay={i * 90}>
                {p}
              </Reveal>
            ))}
          </div>
          <div className="stats">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 110} className="stat">
                <strong>
                  <Counter to={s.value} suffix={s.suffix} />
                </strong>
                <span>{s.label}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── SKILLS ───────────── */}
      <section id="skills" className="section">
        <Head eyebrow="02 · Skills" title="What I bring to the table." />
        <div className="skills">
          {SKILLS.map((g, i) => (
            <Reveal key={g.group} delay={i * 110} className="skillgroup">
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <Reveal className="certs">
          <h3>Certifications &amp; recognition</h3>
          <ul>
            {CERTS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Reveal>
        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[...marquee, ...marquee].map((s, i) => (
              <span key={i}>
                {s}
                <b>×</b>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── PROCEDURES ───────────── */}
      <section id="procedures" className="section">
        <Head
          eyebrow="03 · Procedures"
          title="Procedures, tooth by tooth."
          sub="Hover over a tooth for a quick look at the treatments I carry out for it. Click one to open it as a 3D tooth you can turn around, then hover a treatment to see what it involves."
        />
        <Reveal>
          <ToothChart />
        </Reveal>
      </section>

      {/* ───────────── JOURNEY ───────────── */}
      <section id="journey" className="section">
        <Head eyebrow="04 · Journey" title="Experience & education." />
        <ol className="timeline">
          {JOURNEY.map((j, i) => (
            <Reveal as="li" key={j.title} delay={i * 100} className="tl">
              <span className="tl__when">{j.when}</span>
              <h3>{j.title}</h3>
              <p className="tl__where">{j.where}</p>
              {j.text && <p>{j.text}</p>}
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ───────────── RESUME ───────────── */}
      <section id="resume" className="section">
        <Head eyebrow="05 · Resume" title="The short version." />
        <Reveal className="sheet">
          <div className="sheet__top">
            <div>
              <h3>{PROFILE.prefix} {PROFILE.name}</h3>
              <p className="muted">
                Dental Surgeon · {PROFILE.location}
                {isReal(PROFILE.phone) && <> · {PROFILE.phone}</>}
                {isReal(PROFILE.email) && <> · {PROFILE.email}</>}
              </p>
            </div>
            <ResumeActions file={PROFILE.resumeFile} />
          </div>

          <div className="sheet__cols">
            <div>
              <h4>Summary</h4>
              <p>{PROFILE.summary || PROFILE.bio}</p>

              <h4>Certifications</h4>
              {CERTS.map((c) => (
                <p key={c} className="sheet__skill">{c}</p>
              ))}

              <h4>Clinical skills</h4>
              {SKILLS.map((g) => (
                <p key={g.group} className="sheet__skill">
                  <b>{g.group}:</b> {g.items.join(", ")}
                </p>
              ))}
            </div>
            <div>
              <h4>Experience & education</h4>
              {JOURNEY.map((j) => (
                <div key={j.title} className="sheet__item">
                  <b>{j.title}</b>
                  <span>
                    {j.where} · {j.when}
                  </span>
                  {j.text && <p>{j.text}</p>}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ───────────── CONTACT ───────────── */}
      <section id="contact" className="section contact">
        <Head
          eyebrow="06 · Contact"
          title="Get in touch."
          sub="For appointments, referrals or questions about treatment, call or write to Dr. Mallick in Kolkata."
        />
        <Reveal className="contact__row">
          <a className="btn btn--solid btn--lg" href={PROFILE.phoneHref}>
            {PROFILE.phone} <i>↗</i>
          </a>
          <a className="btn btn--lg" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email} <i>↗</i>
          </a>
        </Reveal>
      </section>

      <footer className="footer">
        <span>
          © {new Date().getFullYear()} {PROFILE.prefix} {PROFILE.name}
        </span>
        <span>Dental Surgeon · Reg. no. 10571A (WBUHS)</span>
      </footer>
    </>
  );
}
