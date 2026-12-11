"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProjectArc } from "./project-arc";
import "./project-gallery.css";

type Project = {
  name: string;
  category: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageNote?: string;
  href: string;
  description: string;
  result: string;
  stack: string[];
};

const desktop = "(min-width: 1101px) and (hover: hover) and (pointer: fine)";

export default function ProjectGallery({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const arc = useRef<ProjectArc | null>(null);
  const [active, setActive] = useState(0);
  const [announcement, announce] = useState("");

  useEffect(() => {
    const gallery = root.current, host = stage.current, surface = canvas.current;
    if (!gallery || !host || !surface || projects.length < 2 || !window.ResizeObserver || !window.createImageBitmap) return;
    const media = window.matchMedia(desktop);
    const images = Array.from(gallery.querySelectorAll<HTMLImageElement>("img[data-arc-source]"));
    const links = gallery.querySelectorAll<HTMLAnchorElement>(".work-gallery__link");
    let version = 0;
    let observer: IntersectionObserver | undefined;

    function stop() {
      version++;
      observer?.disconnect();
      arc.current?.destroy();
      arc.current = null;
      gallery!.removeAttribute("data-arc");
    }

    async function prepare(token: number) {
      const bitmaps: ImageBitmap[] = [];
      try {
        // Reuse the same Next-optimized images as the HTML list; never draw a partial gallery.
        const [{ mountProjectArc }] = await Promise.all([
          import("./project-arc"),
          Promise.all(images.map(img => { img.loading = "eager"; return img.decode(); })),
        ]);
        if (version !== token || !media.matches || !surface!.getContext("2d")) return;
        // A srcset image's natural size can differ from its actual bitmap pixel dimensions.
        const results = await Promise.allSettled(images.map(img => createImageBitmap(img)));
        for (const result of results) if (result.status === "fulfilled") bitmaps.push(result.value);
        if (version !== token || !media.matches || bitmaps.length !== images.length) return;
        gallery!.dataset.arc = "ready";
        arc.current = mountProjectArc(host!, surface!, bitmaps, {
          select: setActive,
          settle: index => announce(projects[index].name),
          open: index => links[index]?.click(),
        });
        setActive(0);
        announce("");
      } catch {
        if (version === token) stop();
      } finally {
        if (version !== token || !arc.current) bitmaps.forEach(bitmap => bitmap.close());
      }
    }

    function sync() {
      stop();
      if (!media.matches) return;
      const token = version;
      if (!window.IntersectionObserver) { void prepare(token); return; }
      observer = new IntersectionObserver(([entry], io) => {
        if (entry.isIntersecting) { io.disconnect(); void prepare(token); }
      }, { rootMargin: "500px 0px" });
      observer.observe(gallery!);
    }
    sync();
    media.addEventListener("change", sync);
    surface.addEventListener("contextlost", stop);
    return () => {
      media.removeEventListener("change", sync);
      surface.removeEventListener("contextlost", stop);
      stop();
    };
  }, [projects]);

  return (
    <div className="work-gallery" ref={root}>
      <div className="work-gallery__head">
        <h2 id="proyectos-titulo">Proyectos seleccionados.</h2>
        <div className="work-gallery__index" role="group" aria-label="Elegir proyecto" aria-describedby="proyectos-teclado">
          <span className="work-gallery__sr" id="proyectos-teclado">Usa las flechas izquierda y derecha para cambiar de proyecto.</span>
          {projects.map((project, i) => (
            <button key={project.name} type="button" aria-pressed={active === i} aria-controls="proyectos-fichas"
              onClick={() => arc.current?.choose(i)}
              onKeyDown={event => {
                const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
                if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
                event.preventDefault();
                const next = (i + step + projects.length) % projects.length;
                event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
                arc.current?.choose(next);
              }}>
              {project.name}
            </button>
          ))}
        </div>
      </div>
      <div className="work-gallery__stage" ref={stage} aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <span className="work-gallery__sr" role="status" aria-atomic="true">{announcement}</span>
      <div className="work-gallery__items" id="proyectos-fichas">
        {projects.map((project, i) => (
          <article className="work-gallery__item" key={project.name} data-current={active === i}>
            <div className="work-gallery__still" data-portrait={project.imageHeight > project.imageWidth || undefined}>
              <Image src={project.image} width={project.imageWidth} height={project.imageHeight} data-arc-source=""
                alt={project.imageNote ? `Inicio móvil de ${project.name}. ${project.imageNote}.` : `Portada de ${project.name}`}
                sizes={project.imageHeight > project.imageWidth ? "(min-width: 680px) 340px, 80vw" : "(min-width: 1440px) 800px, (min-width: 1101px) 59vw, (min-width: 680px) 46vw, 95vw"} />
            </div>
            <div className="work-gallery__details">
              <div className="work-gallery__identity">
                <h3>{project.name}</h3>
                <p className="work-gallery__category">{project.category}</p>
                {project.imageNote && <p className="work-gallery__note">{project.imageNote}</p>}
              </div>
              <div className="work-gallery__copy">
                <p>{project.description} {project.result}</p>
                <p className="work-gallery__stack">{project.stack.join(", ")}</p>
              </div>
              <a className="work-gallery__link" href={project.href} aria-label={`Ver proyecto: ${project.name}`}
                target={project.href.startsWith("http") ? "_blank" : undefined}
                rel={project.href.startsWith("http") ? "noopener noreferrer" : undefined}>
                Ver proyecto
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
