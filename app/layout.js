import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/bebas-neue/400.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

// ── EDIT ME: this text shows in the browser tab and in link previews ──
export const metadata = {
  title: "Dr. Srijita Mallick | Dental Surgeon, Kolkata",
  description:
    "Registered dental surgeon in Kolkata (Reg. no. 10571A, WBUHS). Careful, comfortable dental care: endodontics, restorative, prosthodontics, oral surgery and paediatric treatment.",
};

export const viewport = {
  themeColor: "#f3faf9",
};

// Runs before first paint: restores the saved theme (no flash) and enables scroll-reveal.
const init = `try{var d=document.documentElement;d.classList.add("js");var t=localStorage.getItem("theme");if(!t)t="light";d.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
