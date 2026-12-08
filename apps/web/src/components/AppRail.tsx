import { useRef } from "react";
import type { CatalogApp } from "@airbus-workplace/shared";
import { AppCard } from "./AppCard";
import "./AppRail.css";

export function AppRail({
  title,
  apps,
}: {
  title: string;
  apps: CatalogApp[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(640, el.clientWidth * 0.85), behavior: "smooth" });
  };

  return (
    <section className="app-rail" aria-labelledby={`rail-${title}`}>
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
          >
            ‹
          </button>
          <button
            type="button"
            className="app-rail__nav"
            aria-label={`Défiler ${title} vers la droite`}
            onClick={() => scrollBy(1)}
          >
            ›
          </button>
        </div>
      </div>
      <div className="app-rail__scroller" ref={scrollerRef}>
        {apps.map((app) => (
          <AppCard key={app.id} app={app} />
        ))}
      </div>
    </section>
  );
}
