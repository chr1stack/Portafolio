"use client";

import Image from "next/image";
import { Playfair_Display } from "next/font/google";
import { useEffect, useRef } from "react";
import "./intro-scroll.css";

const lineFont = Playfair_Display({ subsets: ["latin"], weight: "500", style: "normal" });
const lines = ["Christofer Villagrán Rivera", "Construyo sistemas digitales"];
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const signaturePaths = [
  "M160 216 C220 250 389 205 445 138 C355 167 281 194 225 211 Q194 218 215 204 M445 138 C315 175 180 239 92 331 C40 386 31 426 74 420 C137 413 232 355 306 329",
  "M298 312 Q272 337 292 326 L328 299 Q292 337 315 324 L347 298 Q310 337 335 323 L366 297 Q330 336 352 322 L382 296 Q347 335 369 322 L398 296 Q364 333 386 321 L414 295 Q381 333 404 320 L431 294 Q398 332 420 320 L453 293 Q416 330 438 318 L474 291 L423 336 M449 336 Q485 297 564 255",
  "M506 303 Q479 332 500 319 L529 298 Q496 333 518 319 L548 296 Q515 332 536 319 L566 295 Q534 333 555 319 L584 294 Q552 332 573 319 L603 294 Q569 334 590 320 L624 294 Q591 332 610 320 L642 293 Q612 329 635 315 L666 285",
  "M666 270 Q761 199 755 232 L648 349 Q744 242 785 216 Q821 192 837 200",
  "M737 316 L742 310 M759 308 Q789 277 785 299 L779 313 Q821 327 789 334 C700 348 547 359 421 376 C315 390 229 401 215 381 C205 361 296 337 377 333 C474 323 575 318 648 343",
];

export default function IntroScroll() {
  const runway = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = runway.current;
    const viewport = frame.current;
    const image = poster.current;
    if (!section || !viewport || !image) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bands = viewport.querySelectorAll<HTMLElement>(".intro-scroll__band");
    const paths = Array.from(image.querySelectorAll<SVGPathElement>(".intro-scroll__signature-ink path"));
    const edges = image.querySelectorAll<SVGPathElement>(".intro-scroll__signature-edge path");
    // Share one pen across the strokes; reversing scroll retraces the same ink.
    const lengths = paths.map(path => path.getTotalLength());
    const totalLength = lengths.reduce((sum, length) => sum + length, 0);
    let request = 0;
    let active = true;
    let lastKey = "";
    const update = () => {
      request = 0;
      const range = Math.max(1, section.offsetHeight - viewport.clientHeight);
      const scrolled = -section.getBoundingClientRect().top;
      const p = motion.matches ? 1 : clamp(scrolled / range);
      const exit = motion.matches ? 0 : clamp((scrolled - range) / (viewport.clientHeight * 0.8));
      const width = viewport.clientWidth;
      const key = [p, exit, width, motion.matches].join(":");
      if (key === lastKey) return;
      lastKey = key;
      const t = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const compact = width <= 600;
      image.style.setProperty("--intro-width", `${100 - (compact ? 32 : 46) * t}%`);
      image.style.setProperty("--intro-height", `${100 - 43 * t}%`);
      image.style.setProperty("--intro-radius", `${6 * t}px`);
      image.style.setProperty("--intro-scale", String(1.12 - 0.12 * t));
      let ink = totalLength * clamp((p - 0.45) / 0.5);
      paths.forEach((path, i) => {
        const progress = clamp(ink / lengths[i]);
        const offset = String(1 - progress);
        path.style.visibility = edges[i].style.visibility = progress > 0 ? "visible" : "hidden";
        path.style.strokeDashoffset = offset;
        edges[i].style.strokeDashoffset = offset;
        ink -= lengths[i];
      });
      viewport.style.setProperty("--intro-content-opacity", String(1 - exit));
      bands.forEach((band, index) => {
        band.style.transform = `translateX(${motion.matches ? 0 : (index === 1 ? -1 : 1) * (p - 0.5) * width * 0.4}px)`;
      });
    };
    const schedule = () => { if (active && !request) request = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    motion.addEventListener("change", schedule);
    document.fonts.ready.then(schedule);
    schedule();
    return () => {
      active = false;
      cancelAnimationFrame(request);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <section className="intro-scroll" ref={runway} aria-label="Presentación visual de Christofer Villagrán">
      <div className="intro-scroll__frame" ref={frame}>
        <a className="intro-scroll__skip" href="#inicio">Saltar presentación</a>
        <div className="intro-scroll__content">
          <div className="intro-scroll__bands" aria-hidden="true">
            {lines.map((line, index) => (
              <div key={line} className={`intro-scroll__band${index === 1 ? ` ${lineFont.className}` : ""}`}>
                {[0, 1, 2].map(copy => <span key={copy}>{line}</span>)}
              </div>
            ))}
          </div>
          <div className="intro-scroll__poster" ref={poster}>
            <div className="intro-scroll__print">
              <div className="intro-scroll__portrait">
                <Image src="/foto.png" alt="Retrato de Christofer Villagrán" fill sizes="(orientation: portrait) 100vw, 85vh" preload />
              </div>
            </div>
            <div className="intro-scroll__signature" aria-hidden="true">
              <svg viewBox="30 120 830 320" fill="none" strokeLinecap="round" strokeLinejoin="round">
                {["edge", "ink"].map(layer => (
                  <g key={layer} className={`intro-scroll__signature-${layer}`}>
                    {signaturePaths.map(path => <path key={path} pathLength="1" d={path} />)}
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
