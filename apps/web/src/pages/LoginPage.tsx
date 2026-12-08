import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../auth/AuthContext";
import { AirbusLogo } from "../components/AirbusLogo";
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
      <div className="login-page__theme">
        <ThemeToggle />
      </div>
      <motion.div
        className="login-panel"
        initial={reduced ? false : { opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="login-panel__brand">
          <AirbusLogo />
          <h1>Workplace</h1>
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
          <button type="submit" disabled={submitting} data-testid="login-submit">
            {submitting ? "Connexion…" : "Se connecter"}
          </button>
        </form>
        <p className="login-hint">
          Mode démo : <code>demo</code> / <code>demo</code>
        </p>
      </motion.div>
      <motion.div
        className="login-visual"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduced ? 0 : 0.8 }}
      />
    </div>
  );
}
