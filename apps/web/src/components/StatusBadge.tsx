import type { AppStatus } from "@airbus-workplace/shared";
import "./StatusBadge.css";

const LABELS: Record<AppStatus, string> = {
  active: "Actif",
  beta: "Bêta",
  deprecated: "Déprécié",
  maintenance: "Maintenance",
};

export function StatusBadge({ status }: { status: AppStatus }) {
  return (
    <span className={`status-badge status-badge--${status}`}>{LABELS[status]}</span>
  );
}
