// ─────────────────────────────────────────────────────────────────────────
//  ALL THE CONTENT LIVES HERE. Edit this one file and the whole site updates.
//  Anything left empty ("") is hidden automatically, so there are no dead links.
// ─────────────────────────────────────────────────────────────────────────

export const PROFILE = {
  prefix: "Dr.",
  name: "Srijita Mallick",
  initials: "SM",
  status: "Registered dental surgeon · Reg. no. 10571A (WBUHS)",
  tagline: ["Careful", "Comfortable"],
  // Cycles in the line under the name
  roles: [
    "Associate Dentist, Denticity Dental Clinic",
    "BDS, Mansarovar Dental College",
    "Rotary endodontics & restorative care",
    "Dental surgeon in Kolkata",
  ],
  bio: "I'm a patient-focused dental surgeon. I diagnose independently and treat preventive, restorative and emergency cases, and I take time to explain oral care so it lasts beyond the appointment.",
  summary:
    "Registered dental surgeon in Kolkata (Reg. no. 10571A, WBUHS) with a BDS from Mansarovar Dental College, Bhopal. Currently Associate Dentist at Denticity Dental Clinic. Clinical work across general dentistry, endodontics, oral surgery, prosthodontics and paediatric care, with hands-on training in rotary endodontics and cosmetic dentistry.",
  location: "Kolkata, India",

  email: "drsrijitamallick@gmail.com",
  phone: "+91 90640 58024",
  phoneHref: "tel:+919064058024",

  photo: "/papri-hero.webp",
  photoRatio: "864 / 1500",
  ghostWord: "DENTISTRY", // faint word behind the photo that reacts to the mouse
  tagTop: "Dental Surgeon", // small label above the big tagline, right side of the hero

  // Leave "" to use the "Save as PDF" button, which prints the Resume section.
  resumeFile: "",
};

export const ABOUT = [
  "I'm a registered dental surgeon in Kolkata. I completed my BDS at Mansarovar Dental College in Bhopal, followed by a rotatory internship where I worked in every department.",
  "I'm now an Associate Dentist at Denticity Dental Clinic. I formulate diagnoses, interpret radiographs and carry out restorative work, extractions, rotary root canals, paediatric treatment and prosthetic care, and I assist with dental implants.",
  "I take time to explain oral care to every patient so it lasts beyond the appointment. For appointments, referrals or questions about treatment, call or write to me.",
];

export const STATS = [
  { value: 6, suffix: "", label: "Years of BDS training, 2019 to 2025" },
  { value: 3, suffix: "", label: "Clinical posts: a rotatory internship and two associate roles" },
  { value: 6, suffix: "", label: "Areas of clinical practice, from endodontics to oral surgery" },
];

export const SKILLS = [
  {
    group: "Endodontics",
    items: [
      "Rotary endodontics, single and multiple visits",
      "Mechanical obturation of single and multi-rooted canals",
      "Pulpectomy",
    ],
  },
  {
    group: "Restorative",
    items: ["Composite restorations", "GIC restorations", "Crowns and bridges", "Fibre post and core build-ups", "Metal post and core build-ups"],
  },
  {
    group: "Prosthodontics",
    items: [
      "Crown and bridge preparation and placement",
      "Multi-unit bridges",
      "Complete dentures",
      "Removable partial dentures",
      "Fixed partial dentures",
    ],
  },
  {
    group: "Aesthetic dentistry",
    items: ["Porcelain laminates", "Teeth whitening"],
  },
  {
    group: "Oral surgery",
    items: ["Surgical extraction, single-rooted teeth", "Surgical extraction, multi-rooted teeth", "Post-surgery management"],
  },
  {
    group: "Periodontal care",
    items: ["Ultrasonic scaling", "Teeth polishing"],
  },
];

// Short labels for the scrolling band under Skills
export const MARQUEE = [
  "Rotary Endodontics",
  "Restorative Dentistry",
  "Prosthodontics",
  "Aesthetic Dentistry",
  "Oral Surgery",
  "Periodontal Care",
  "Radiographic Interpretation",
  "Paediatric Dentistry",
];

export const CERTS = [
  "Basic Life Support (BLS), National Medicos Organisation, Dakkhin Bango",
  "Hands-On Rotary Endodontics Training, Mansarovar Dental College",
  "Hands-On Cosmetic Dentistry, Mansarovar Dental College",
  "Tobacco De-addiction Therapies, Mansarovar Dental College",
];

// Interactive tooth chart. Tap a tooth to see the treatments for that tooth type.
export const TEETH = {
  I: { n: "Incisor", p: ["Anterior extractions", "Composite restorations", "Porcelain laminates", "Teeth whitening", "Ultrasonic scaling and polishing"] },
  C: { n: "Canine", p: ["Anterior extractions", "Composite and GIC restorations", "Crowns and bridges", "Porcelain laminates", "Root canal treatment"] },
  P: { n: "Premolar", p: ["Composite and GIC restorations", "Rotary root canal treatment", "Post and core build-ups", "Crowns and bridges", "Extractions", "Scaling and polishing"] },
  M: { n: "Molar", p: ["Rotary root canal treatment", "Mechanical obturation of multi-rooted canals", "Surgical extractions", "Crowns, bridges and dentures", "Implant assistance", "Post-surgery management"] },
};

// Experience and education, newest first.
export const JOURNEY = [
  {
    when: "Feb 2026 – Present",
    title: "Associate Dentist",
    where: "Denticity Dental Clinic, Kolkata",
    text: "Formulating diagnosis, radiographic interpretation, restorative procedures, local anaesthesia, anterior and posterior extractions, root canal treatment (rotary filing), dental implant assistance, paediatric dental treatment and prosthetic treatment (RPD and CD).",
  },
  {
    when: "Jul – Dec 2025",
    title: "Associate Dentist",
    where: "Agarwal Dental Clinic",
    text: "Formulating diagnosis, radiographic interpretation, restorative procedures, local anaesthesia, anterior extractions, root canal treatment (hand filing), paediatric dental treatment and patient management.",
  },
  {
    when: "Apr 2024 – May 2025",
    title: "Rotatory Internship",
    where: "Mansarovar Dental College, Bhopal",
    text: "Worked in every department and routinely performed all treatments, including single and multi-visit rotary endodontics, surgical extractions and post-surgery care.",
  },
  {
    when: "2019 – 2025",
    title: "Bachelor of Dental Surgery (BDS)",
    where: "Mansarovar Dental College, Bhopal, Madhya Pradesh",
    text: "",
  },
  {
    when: "2016 – 2018",
    title: "Senior Secondary",
    where: "Kendriya Vidyalaya, NTPC Farakka, West Bengal",
    text: "",
  },
  {
    when: "2016",
    title: "Secondary",
    where: "Delhi Public School, NTPC, Farakka, West Bengal",
    text: "",
  },
];

export const NAV = [
  ["about", "About"],
  ["skills", "Skills"],
  ["procedures", "Procedures"],
  ["journey", "Journey"],
  ["resume", "Resume"],
  ["contact", "Contact"],
];

export const isReal = (v) => Boolean(v) && v !== "#" && !String(v).includes("example.com");
