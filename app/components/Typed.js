"use client";
import { useEffect, useState } from "react";

// Types and deletes each phrase in turn. Static first phrase if motion is reduced.
export default function Typed({ words }) {
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0,
      i = 0,
      del = true,
      timer;
    i = words[0].length;
    const tick = () => {
      const word = words[w];
      setText(word.slice(0, i));
      if (!del && i === word.length) {
        del = true;
        timer = setTimeout(tick, 1600);
        return;
      }
      if (del && i === 0) {
        del = false;
        w = (w + 1) % words.length;
      }
      i += del ? -1 : 1;
      timer = setTimeout(tick, del ? 35 : 70);
    };
    timer = setTimeout(tick, 1800);
    return () => clearTimeout(timer);
  }, [words]);

  return (
    <span className="typed" aria-label={words.join(", ")}>
      <span aria-hidden="true">{text}</span>
      <span className="typed__caret" aria-hidden="true" />
    </span>
  );
}
