import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../auth/AuthContext";
import { AirbusLogo } from "../components/AirbusLogo";
import { AtmosphereBackground } from "../components/AtmosphereBackground";
import { GlowCursor } from "../components/GlowCursor";
import { LetterReveal } from "../components/LetterReveal";
import { MagneticButton } from "../components/MagneticButton";
import { ThemeToggle } from "../components/ThemeToggle";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import "./LoginPage.css";

export function LoginPage() {
  const { user, loading, login } = useAuth();
  const reduced = usePrefersReducedMotion();
  const [username, setUsername] = useState("demo");
  const [password, setPassword] = useState("demo");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <AtmosphereBackground />
      <GlowCursor />
      <div className="login-page__theme">
        <ThemeToggle />
      </div>

      <motion.div
        className="login-panel glass"
        layout
        initial={reduced ? false : { opacity: 0, x: -40, filter: "blur(10px)" }}
        animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
        transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="login-panel__brand">
          <AirbusLogo />
          <LetterReveal text="Workplace" className="login-panel__title neon-text" />
          <p>Customer Services · catalogue d'applications</p>
        </div>

        <form className="login-form" onSubmit={onSubmit} noValidate>
          <label>
            Identifiant
            <input
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              data-testid="login-username"
            />
          </label>
          <label>
            Mot de passe
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              data-testid="login-password"
            />
          </label>
          {error && (
            <p className="login-form__error" role="alert">
              {error}
            </p>
          )}
          <MagneticButton
            className="magnetic-btn--solid-blue login-form__submit"
            disabled={submitting}
            data-testid="login-submit"
            type="submit"
          >
            {submitting ? "Connexion…" : "Se connecter"}
          </MagneticButton>
        </form>
        <p className="login-hint">
          Mode démo : <code>demo</code> / <code>demo</code>
        </p>
      </motion.div>

      <motion.div
        className="login-visual"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 1 }}
      >
        <div className="login-visual__frame">
          <div className="login-visual__beam" />
          <p className="login-visual__caption">Digital Workplace</p>
        </div>
      </motion.div>
    </div>
  );
}
