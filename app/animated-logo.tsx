"use client";

import { useEffect, useRef } from "react";
import "./animated-logo.css";

export default function AnimatedLogo() {
  const host = useRef<HTMLSpanElement>(null);
  const clock = useRef({ elapsed: 0 });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let alive = true;
    let frame = 0;
    let previous = 0;
    let svg: SVGSVGElement | null = null;
    let paths: SVGPathElement[] = [];
    let fills: SVGPathElement[] = [];
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; previous = 0; wake.current(); });
    observer.observe(node);
    const change = () => { previous = 0; wake.current(); };
    const visibility = () => { previous = 0; wake.current(); };
    motion.addEventListener("change", change);
    document.addEventListener("visibilitychange", visibility);
    change();
    const ease = (value: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, value)));
    const tick = (now: number) => {
      frame = 0;
      if (!alive) return;
      if (!motion.matches && visible && !document.hidden) {
        if (previous) clock.current.elapsed = (clock.current.elapsed + now - previous) % 5600;
        previous = now;
      } else previous = 0;
      if (svg) {
        const t = clock.current.elapsed;
        const fill = motion.matches ? 1 : ease((t - 3100) / 700);
        svg.style.opacity = String(motion.matches ? 1 : 1 - ease((t - 5000) / 600));
        paths.forEach((path) => {
          const length = Number(path.dataset.length);
          const delay = Number(path.dataset.delay);
          path.style.strokeDashoffset = String(length * (1 - ease((t - delay) / 2650)));
          path.style.strokeOpacity = String(motion.matches ? 0 : 1 - fill);
        });
        fills.forEach((path) => { path.style.fillOpacity = String(fill); });
      }
      if (!motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    wake.current = () => { if (alive && svg && !frame) frame = requestAnimationFrame(tick); };
    fetch("/logo-christofer-color.svg").then((response) => {
      if (!response.ok) throw new Error("Logo no disponible");
      return response.text();
    }).then((text) => {
      if (!alive) return;
      const parsed = new DOMParser().parseFromString(text, "image/svg+xml");
      const source = parsed.documentElement;
      if (source.localName !== "svg" || parsed.querySelector("parsererror")) throw new Error("SVG inválido");
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", source.getAttribute("viewBox") || "185 55 1225 420");
      svg.setAttribute("aria-hidden", "true");
      const wrapper = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const outlines = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const filled = document.createElementNS("http://www.w3.org/2000/svg", "g");
      for (const [groupIndex, group] of Array.from(source.querySelectorAll("g[id]")).entries()) {
        const groupFill = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const groupOutline = document.createElementNS("http://www.w3.org/2000/svg", "g");
        const transform = group.getAttribute("transform");
        if (transform) {
          groupFill.setAttribute("transform", transform);
          groupOutline.setAttribute("transform", transform);
        }
        filled.appendChild(groupFill);
        outlines.appendChild(groupOutline);
        for (const original of Array.from(group.querySelectorAll("path"))) {
          const data = original.getAttribute("d") || "";
          const fillPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
          fillPath.setAttribute("d", data);
          fillPath.setAttribute("fill-rule", "evenodd");
          fillPath.setAttribute("fill", group.id === "retrato" ? (original.getAttribute("fill") || "#171717") : "#171717");
          groupFill.appendChild(fillPath);
          const contours = group.id === "retrato" ? [data] : (data.match(/M[^M]*/g) || [data]);
          contours.forEach((contour, index) => {
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", contour);
            path.setAttribute("fill", "none");
            path.setAttribute("stroke", "#ed430b");
            path.setAttribute("stroke-width", "3.5");
            path.setAttribute("stroke-linecap", "round");
            path.setAttribute("stroke-linejoin", "round");
            path.dataset.delay = String(Math.min(360, groupIndex * 60 + index * 4));
            groupOutline.appendChild(path);
          });
        }
      }
      wrapper.append(filled, outlines);
      svg.appendChild(wrapper);
      node.replaceChildren(svg);
      paths = Array.from(outlines.querySelectorAll("path"));
      fills = Array.from(filled.querySelectorAll("path"));
      paths.forEach((path) => {
        const length = path.getTotalLength();
        path.dataset.length = String(length);
        path.style.strokeDasharray = String(length);
      });
      wake.current();
    }).catch(() => { /* The existing text remains available if the asset fails. */ });
    return () => { alive = false; wake.current = () => {}; cancelAnimationFrame(frame); observer.disconnect(); motion.removeEventListener("change", change); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  return (
    <span className="animated-logo">
      <a href="#inicio" className="animated-logo__link" aria-label="Christofer Villagrán, ir al inicio">
        <span ref={host} className="animated-logo__image"><span>Christofer Villagrán</span></span>
      </a>
    </span>
  );
}
