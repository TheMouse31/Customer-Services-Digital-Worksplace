import { motion, useMotionValue, useTransform } from "framer-motion";
import type { CatalogApp } from "@airbus-workplace/shared";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { StatusBadge } from "./StatusBadge";
import "./AppCard.css";

export function AppCard({ app }: { app: CatalogApp }) {
  const reduced = usePrefersReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-40, 40], [6, -6]);
  const rotateY = useTransform(x, [-40, 40], [-8, 8]);

  return (
    <motion.a
      className="app-card"
      href={app.url}
      target="_blank"
      rel="noopener noreferrer"
      style={
        reduced
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 800,
            }
      }
      whileHover={
        reduced
          ? undefined
          : {
              scale: 1.05,
              zIndex: 2,
              transition: { type: "spring", stiffness: 320, damping: 22 },
            }
      }
      onMouseMove={(event) => {
        if (reduced) return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set(event.clientX - rect.left - rect.width / 2);
        y.set(event.clientY - rect.top - rect.height / 2);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <div className="app-card__media" aria-hidden="true">
        {app.logo ? (
          <img src={app.logo} alt="" className="app-card__logo" />
        ) : (
          <div className="app-card__fallback">{app.name.slice(0, 2)}</div>
        )}
      </div>
      <div className="app-card__body">
        <div className="app-card__meta">
          <StatusBadge status={app.status} />
          <span className="app-card__owner">{app.owner}</span>
        </div>
        <h3 className="app-card__title">{app.name}</h3>
        <p className="app-card__desc">{app.description}</p>
        <ul className="app-card__tags">
          {app.tags.slice(0, 3).map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
    </motion.a>
  );
}
