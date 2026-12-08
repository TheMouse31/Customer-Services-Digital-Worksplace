import { useTheme } from "../theme/ThemeContext";
import "./ThemeToggle.css";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={
        theme === "light" ? "Activer le thème sombre" : "Activer le thème clair"
      }
    >
      {theme === "light" ? "Sombre" : "Clair"}
    </button>
  );
}
