import { useState } from "react";
import { Icon } from "../components/common/Icon";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../types";

const ROLE_OPTIONS = [
  {
    key: ROLES.DOCTOR,
    label: "Doctor",
    demoId: "DOC-OPD-101",
    demoEmail: "priya.sharma@hims.hospital",
    demoPass: "CLINIC-MD-2026",
  },
  {
    key: ROLES.RECEPTIONIST,
    label: "Receptionist",
    demoId: "REC-FDK-102",
    demoEmail: "reception@hims.hospital",
    demoPass: "DESK-OPD-2026",
  },
  {
    key: ROLES.ADMIN,
    label: "Admin",
    demoId: "EMP-ADM-001",
    demoEmail: "admin@hims.hospital",
    demoPass: "HIMS-ADM-2026",
  },
];

export function StaffLoginPage({ navigate }) {
  const { loginStaff } = useAuth();
  const [selectedRole, setSelectedRole] = useState(ROLES.DOCTOR);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !password) {
      return setError("Please enter both your staff username/email and password.");
    }

    try {
      setSubmitting(true);
      const session = await loginStaff({
        identifier,
        password,
        expectedRole: selectedRole,
      });
      const role = session.user.role;
      if (role === ROLES.ADMIN) navigate("/admin");
      else if (role === ROLES.DOCTOR) navigate("/doctor");
      else if (role === ROLES.RECEPTIONIST) navigate("/receptionist");
      else navigate("/");
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const activeRoleMeta = ROLE_OPTIONS.find((r) => r.key === selectedRole);

  return (
    <div className="auth-page-wrap">
      <div className="auth-card">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="brand-mark-box">+</div>
            <div className="sidebar-brand-text">
              <strong>PCT-HIMS</strong>
              <small>Staff Authorisation</small>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-xs btn-outline"
            onClick={() => navigate("/")}
          >
            ← Patient Home
          </button>
        </div>

        <h1 style={{ margin: "0 0 6px", fontSize: 21 }}>Staff Portal Login</h1>
        <p style={{ margin: "0 0 18px", fontSize: 13, color: "var(--txt-muted)" }}>
          Select your role and sign in with your staff username or email.
        </p>

        <div className="role-selector-tabs" role="tablist" aria-label="Staff role">
          {ROLE_OPTIONS.map((r) => (
            <button
              key={r.key}
              type="button"
              role="tab"
              aria-selected={selectedRole === r.key}
              className={`role-tab-btn ${selectedRole === r.key ? "active" : ""}`}
              onClick={() => {
                setSelectedRole(r.key);
                setError("");
              }}
            >
              {r.label}
            </button>
          ))}
        </div>

        {error && <div className="alert-banner is-err">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="field-group">
            <label className="field-label">Username or Email</label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={`${activeRoleMeta?.demoId} or ${activeRoleMeta?.demoEmail}`}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            <Icon name="shield" size={16} />
            {submitting ? "Verifying JWT..." : `Sign In as ${activeRoleMeta?.label}`}
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            padding: 12,
            borderRadius: "var(--radius-md)",
            background: "var(--bg-subtle)",
            fontSize: 12,
            color: "var(--txt-muted)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <div>
            <strong>Demo {activeRoleMeta?.label}:</strong> {activeRoleMeta?.demoId} /{" "}
            {activeRoleMeta?.demoPass}
          </div>
          <button
            type="button"
            className="btn btn-xs btn-outline"
            onClick={() => {
              setIdentifier(activeRoleMeta.demoId);
              setPassword(activeRoleMeta.demoPass);
              setError("");
            }}
          >
            Fill
          </button>
        </div>
      </div>
    </div>
  );
}
