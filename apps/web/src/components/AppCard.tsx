import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import type { CatalogApp } from "@airbus-workplace/shared";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { usePointerModality } from "../hooks/usePointerModality";
import { StatusBadge } from "./StatusBadge";
import "./AppCard.css";

export function AppCard({
  app,
  index = 0,
}: {
  app: CatalogApp;
  index?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const { canHover, fine } = usePointerModality();
  const fancy = !reduced && canHover && fine;
  const ref = useRef<HTMLAnchorElement>(null);
  const [expanded, setExpanded] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const rx = useSpring(rotateX, { stiffness: 220, damping: 18 });
  const ry = useSpring(rotateY, { stiffness: 220, damping: 18 });
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(0,163,224,0.28), transparent 55%)`;

  const onMove = (e: React.MouseEvent) => {
    if (!fancy || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    mx.set(px);
    my.set(py);
    const nx = (px / rect.width) * 2 - 1;
    const ny = (py / rect.height) * 2 - 1;
    rotateY.set(nx * 10);
    rotateX.set(-ny * 8);
  };

  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    setExpanded(false);
  };

  return (
    <motion.a
      ref={ref}
      className={`app-card ${expanded ? "app-card--expanded" : ""}`}
      href={app.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor-hover
      layout
      initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: reduced ? 0 : 0.45,
        delay: reduced ? 0 : Math.min(index * 0.06, 0.36),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={
        fancy
          ? {
              rotateX: rx,
              rotateY: ry,
              transformPerspective: 900,
              transformStyle: "preserve-3d",
            }
          : undefined
      }
      onMouseMove={onMove}
      onMouseEnter={() => fancy && setExpanded(true)}
      onMouseLeave={onLeave}
      whileHover={
        fancy
          ? {
              scale: 1.08,
              zIndex: 5,
              transition: { type: "spring", stiffness: 320, damping: 20 },
            }
          : undefined
      }
    >
      {fancy && (
        <motion.div
          className="app-card__spotlight"
          style={{ background: spotlight }}
          aria-hidden="true"
        />
      )}
      <div className="app-card__media" aria-hidden="true">
        <div className="app-card__orb" />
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
