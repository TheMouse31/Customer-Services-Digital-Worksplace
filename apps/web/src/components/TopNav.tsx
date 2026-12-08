import { AirbusLogo } from "./AirbusLogo";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "../auth/AuthContext";
import "./TopNav.css";

export function TopNav() {
  const { user, logout } = useAuth();

  return (
    <header className="topnav">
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
          <button type="button" className="topnav__logout" onClick={() => void logout()}>
            Déconnexion
          </button>
        )}
      </div>
    </header>
  );
}
