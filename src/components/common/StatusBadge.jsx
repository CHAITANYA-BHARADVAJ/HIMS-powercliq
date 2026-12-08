import { STATUS_META } from "../../types";

export function StatusBadge({ status, label }) {
  const key = (status || "scheduled").toLowerCase();
  const meta = STATUS_META[key];
  const display = label || meta?.label || key.replace(/_/g, " ");
  return <span className={`status-badge status-${key}`}>{display}</span>;
}
