import { useRef } from "react";
import { motion } from "framer-motion";
import type { CatalogApp } from "@airbus-workplace/shared";
import { AppCard } from "./AppCard";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import "./AppRail.css";

export function AppRail({
  title,
  apps,
}: {
  title: string;
  apps: CatalogApp[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  const scrollBy = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.min(720, el.clientWidth * 0.85),
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <motion.section
      className="app-rail"
      aria-labelledby={`rail-${title}`}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="app-rail__header">
        <h2 id={`rail-${title}`} className="app-rail__title">
          {title}
        </h2>
        <div className="app-rail__controls">
          <button
            type="button"
            className="app-rail__nav"
            aria-label={`Défiler ${title} vers la gauche`}
            onClick={() => scrollBy(-1)}
            data-cursor-hover
          >
            ‹
          </button>
          <button
            type="button"
            className="app-rail__nav"
            aria-label={`Défiler ${title} vers la droite`}
            onClick={() => scrollBy(1)}
            data-cursor-hover
          >
            ›
          </button>
        </div>
      </div>
      <div className="app-rail__scroller" ref={scrollerRef}>
        {apps.map((app, i) => (
          <AppCard key={app.id} app={app} index={i} />
        ))}
      </div>
    </motion.section>
  );
}
