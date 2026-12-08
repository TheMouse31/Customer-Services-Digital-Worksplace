import { motion } from "framer-motion";
import { AirbusLogo } from "./AirbusLogo";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "../auth/AuthContext";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import "./TopNav.css";

export function TopNav() {
  const { user, logout } = useAuth();
  const reduced = usePrefersReducedMotion();

  return (
    <motion.header
      className="topnav glass"
      initial={reduced ? false : { y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="topnav__brand">
        <AirbusLogo />
        <div className="topnav__titles">
          <span className="topnav__product">Workplace</span>
          <span className="topnav__dept">Customer Services</span>
        </div>
      </div>
      <div className="topnav__actions">
        {user && (
          <div className="topnav__user" title={user.groups.join(", ")}>
            <span className="topnav__name">{user.displayName}</span>
            <span className="topnav__groups">
              {user.groups.slice(0, 2).join(" · ") || "Aucun groupe"}
            </span>
          </div>
        )}
        <ThemeToggle />
        {user && (
          <button
            type="button"
            className="topnav__logout"
            onClick={() => void logout()}
            data-cursor-hover
          >
            Déconnexion
          </button>
        )}
      </div>
    </motion.header>
  );
}
