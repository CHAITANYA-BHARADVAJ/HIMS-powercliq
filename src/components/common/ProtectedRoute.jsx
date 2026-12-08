import { useAuth } from "../../context/AuthContext";
import { Icon } from "./Icon";

/**
 * Authorization Guard Component:
 * Ensures a user is logged in AND has one of the allowed roles before
 * rendering a protected portal.
 */
export function ProtectedRoute({ allowedRoles = [], navigate, children }) {
  const { isAuthenticated, role, user, logout } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="auth-page-wrap">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <div className="brand-mark-box" style={{ margin: "0 auto 14px" }}>
            <Icon name="shield" size={18} />
          </div>
          <h2 style={{ margin: "0 0 8px" }}>Authentication Required</h2>
          <p style={{ margin: "0 0 20px", fontSize: 13.5, color: "var(--txt-muted)" }}>
            You must sign in with an authorized account before accessing this portal.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={() => navigate("/")}>
              Patient Login / Home
            </button>
            <button className="btn btn-outline" onClick={() => navigate("/staff-login")}>
              Staff Login (Admin / Doctor / Reception)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <div className="auth-page-wrap">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <div
            className="brand-mark-box"
            style={{ margin: "0 auto 14px", background: "var(--danger)" }}
          >
            <Icon name="shield" size={18} />
          </div>
          <h2 style={{ margin: "0 0 8px" }}>Access Denied (403)</h2>
          <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--txt-muted)" }}>
            Signed in as <strong>{user?.full_name}</strong> ({role}). Your role does not have
            permission to view this section.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              className="btn btn-primary"
              onClick={() => navigate(role === "patient" ? "/patient" : `/${role}`)}
            >
              Go to My Portal
            </button>
            <button
              className="btn btn-outline"
              onClick={() => {
                logout();
                navigate("/staff-login");
              }}
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
