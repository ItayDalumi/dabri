import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Finds the largest font size at which `text` fits inside the container
 * without scrolling, using an off-screen mirror element and binary search.
 */
export function useAutoFitText(text: string, placeholder = '', min = 22, maxCap = 132) {
  const boxRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ fontSize: maxCap, height: 0 });
  const [box, setBox] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const mirror = mirrorRef.current;
    if (!mirror || !box.w || !box.h) return;
    // The empty-state placeholder stays modest; real text gets the full size.
    const cap = text ? maxCap : 60;
    const max = Math.max(min, Math.min(cap, box.w * 0.3, box.h * 0.45));
    mirror.style.width = `${box.w}px`;
    // Zero-width space keeps a trailing newline measurable.
    mirror.textContent = (text || placeholder || 'א') + '\u200b';
    let lo = min;
    let hi = max;
    for (let i = 0; i < 12 && hi - lo > 0.5; i++) {
      const mid = (lo + hi) / 2;
      mirror.style.fontSize = `${mid}px`;
      if (mirror.scrollHeight <= box.h && mirror.scrollWidth <= box.w) lo = mid;
      else hi = mid;
    }
    const fontSize = Math.floor(lo);
    mirror.style.fontSize = `${fontSize}px`;
    setFit({ fontSize, height: Math.min(mirror.scrollHeight, box.h) });
  }, [text, placeholder, box, min, maxCap]);

  return { boxRef, mirrorRef, ...fit };
}
