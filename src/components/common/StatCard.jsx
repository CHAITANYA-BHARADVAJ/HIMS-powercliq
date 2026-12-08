import { Icon } from "./Icon";

export function StatCard({ label, value, note, icon = "activity", tone = "blue" }) {
  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <span className={`kpi-icon is-${tone}`}>
          <Icon name={icon} size={18} />
        </span>
      </div>
      <div className="kpi-value">{value}</div>
      {note && <div className="kpi-note">{note}</div>}
    </div>
  );
}
