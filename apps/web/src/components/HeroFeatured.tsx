import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { CatalogApp } from "@airbus-workplace/shared";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { usePointerModality } from "../hooks/usePointerModality";
import { LetterReveal } from "./LetterReveal";
import { MagneticButton } from "./MagneticButton";
import { StatusBadge } from "./StatusBadge";
import "./HeroFeatured.css";

export function HeroFeatured({ app }: { app: CatalogApp }) {
  const reduced = usePrefersReducedMotion();
  const { canHover, fine } = usePointerModality();
  const parallax = !reduced && canHover && fine;
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const smx = useSpring(mx, { stiffness: 80, damping: 20 });
  const smy = useSpring(my, { stiffness: 80, damping: 20 });
  const layerX = useTransform(smx, [0, 1], [-18, 18]);
  const layerY = useTransform(smy, [0, 1], [-12, 12]);
  const visualX = useTransform(smx, [0, 1], [22, -22]);
  const visualY = useTransform(smy, [0, 1], [14, -14]);

  return (
    <section
      className="hero"
      aria-labelledby="hero-title"
      onMouseMove={(e) => {
        if (!parallax) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - rect.left) / rect.width);
        my.set((e.clientY - rect.top) / rect.height);
      }}
    >
      <div className="hero__backdrop" aria-hidden="true" />
      <motion.div
        className="hero__mesh"
        aria-hidden="true"
        style={parallax ? { x: layerX, y: layerY } : undefined}
      />

      <motion.div
        className="hero__content"
        initial={reduced ? false : { opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="hero__eyebrow">À la une · {app.subDepartment}</p>
        <LetterReveal
          id="hero-title"
          text={app.name}
          className="hero__title neon-text"
          as="h1"
        />
        <motion.p
          className="hero__desc"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 0.45, duration: reduced ? 0 : 0.5 }}
        >
          {app.description}
        </motion.p>
        <motion.div
          className="hero__actions"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 0.6, duration: reduced ? 0 : 0.45 }}
        >
          <MagneticButton as="a" href={app.url} className="hero__cta">
            Lancer l'application
          </MagneticButton>
          <StatusBadge status={app.status} />
        </motion.div>
      </motion.div>

      <motion.div
        className="hero__visual"
        aria-hidden="true"
        style={parallax ? { x: visualX, y: visualY } : undefined}
        initial={reduced ? false : { opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.1 }}
      >
        <div className="hero__ring hero__ring--a" />
        <div className="hero__ring hero__ring--b" />
        {app.logo ? (
          <img src={app.logo} alt="" className="hero__logo" />
        ) : (
          <div className="hero__mark">{app.name.slice(0, 1)}</div>
        )}
      </motion.div>
    </section>
  );
}
