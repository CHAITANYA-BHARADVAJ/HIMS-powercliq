import { useEffect, useState } from "react";
import { getConnectionStatus } from "../../services/api";
import { Icon } from "./Icon";

function getInitials(name = "User") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("");
}

/**
 * Unified PortalLayout shared across Patient, Doctor, Receptionist, and Admin portals
 * so every page maintains consistent UI/UX.
 */
export function PortalLayout({
  portalName,
  roleLabel,
  accentTeal = false,
  navGroups = [],
  activeKey,
  onSelectNav,
  user,
  onLogout,
  title,
  subtitle,
  topbarActions,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLive = getConnectionStatus();

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <div className="portal-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? "is-visible" : ""}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`portal-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <div className={`brand-mark-box ${accentTeal ? "is-teal" : ""}`}>+</div>
          <div className="sidebar-brand-text">
            <strong>PCT-HIMS</strong>
            <small>{portalName}</small>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label={portalName}>
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="sidebar-group-label">{group.label}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {group.items.map((item) => {
                  const isActive = activeKey === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`sidebar-link ${isActive ? "active" : ""}`}
                      onClick={() => {
                        onSelectNav(item.key);
                        setMobileOpen(false);
                      }}
                    >
                      <Icon name={item.icon} size={18} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <div className="user-avatar">{getInitials(user?.full_name || "U")}</div>
            <div className="user-meta">
              <strong>{user?.full_name || "Signed User"}</strong>
              <small>{roleLabel}</small>
            </div>
          </div>
          <button type="button" className="sidebar-link" onClick={onLogout}>
            <Icon name="logout" size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" size={18} />
            </button>
            <div className="topbar-title">
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
          </div>

          <div className="topbar-right">
            {topbarActions}
            <span className={`connection-pill ${isLive ? "is-live" : "is-local"}`}>
              <span className="dot-pulse" />
              {isLive ? "Live API" : "Syncing"}
            </span>
            <span className={`role-badge ${accentTeal ? "is-teal" : ""}`}>{roleLabel}</span>
          </div>
        </header>

        <main className="portal-content">{children}</main>
      </div>
    </div>
  );
}
