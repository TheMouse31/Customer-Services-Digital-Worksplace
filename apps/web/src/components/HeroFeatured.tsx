import { motion } from "framer-motion";
import type { CatalogApp } from "@airbus-workplace/shared";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { StatusBadge } from "./StatusBadge";
import "./HeroFeatured.css";

export function HeroFeatured({ app }: { app: CatalogApp }) {
  const reduced = usePrefersReducedMotion();

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__backdrop" aria-hidden="true" />
      <motion.div
        className="hero__content"
        initial={reduced ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="hero__eyebrow">À la une · {app.subDepartment}</p>
        <h1 id="hero-title" className="hero__title">
          {app.name}
        </h1>
        <p className="hero__desc">{app.description}</p>
        <div className="hero__actions">
          <a className="hero__cta" href={app.url} target="_blank" rel="noopener noreferrer">
            Lancer l'application
          </a>
          <StatusBadge status={app.status} />
        </div>
      </motion.div>
      <motion.div
        className="hero__visual"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.08 }}
      >
        {app.logo ? (
          <img src={app.logo} alt="" className="hero__logo" />
        ) : (
          <div className="hero__mark">{app.name.slice(0, 1)}</div>
        )}
      </motion.div>
    </section>
  );
}
