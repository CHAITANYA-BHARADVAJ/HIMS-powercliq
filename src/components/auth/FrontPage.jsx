import { useEffect, useState } from "react";
import { StatusBadge } from "../common/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import { ROLES } from "../../types";

const PUBLIC_DEPARTMENTS = [
  { code: "CARD", name: "Cardiology", desc: "Heart & vascular outpatient care, ECG, and cardiac consults." },
  { code: "ORTH", name: "Orthopedics", desc: "Bone, joint, fracture, and sports injury specialists." },
  { code: "GENM", name: "General Medicine", desc: "Primary outpatient consultations, fever, and chronic care." },
  { code: "PEDI", name: "Pediatrics", desc: "Comprehensive child & adolescent health services." },
  { code: "DERM", name: "Dermatology", desc: "Skin, hair, and clinical dermatology consultations." },
];

export function FrontPage({ navigate }) {
  const { isAuthenticated, role, user, loginPatient, logout } = useAuth();

  const [serverOnline, setServerOnline] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [identifier, setIdentifier] = useState("");
  const [verification, setVerification] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .checkHealth()
      .then((res) => {
        if (active && res?.status === "ok") setServerOnline(true);
      })
      .catch(() => {
        if (active) setServerOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Only call protected /api/opd/* endpoints when authenticated (v1.2.2 rule)
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    Promise.all([api.getDepartments(), api.getDoctors()])
      .then(([depts, docs]) => {
        if (active) {
          setDepartments(depts);
          setDoctors(docs);
        }
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  async function handlePatientLogin(e) {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !verification.trim()) {
      return setError("Enter your UHID or Phone, and Date of Birth to verify.");
    }
    try {
      setSubmitting(true);
      await loginPatient({ identifier, verification });
      navigate("/patient");
    } catch (err) {
      setError(err.message || "Patient sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-page)" }}>
      {/* Top Public Header */}
      <header className="public-header">
        <div className="public-header-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="brand-mark-box is-teal">+</div>
            <div className="sidebar-brand-text">
              <strong style={{ fontSize: 17 }}>PCT-HIMS</strong>
              <small>Hospital Information Management System</small>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className={`connection-pill ${serverOnline ? "is-live" : "is-local"}`}>
              <span className="dot-pulse" />
              {serverOnline ? "System Online" : "Checking Server"}
            </span>

            {isAuthenticated && (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate(role === ROLES.PATIENT ? "/patient" : `/${role}`)}
                >
                  Open {role === ROLES.PATIENT ? "Patient" : role} Portal ({user?.full_name})
                </button>
                <button type="button" className="btn btn-outline" onClick={logout}>
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="public-main">
        {/* Hero + Patient Login */}
        <section className="hero-grid">
          <div className="hero-banner">
            <span className="hero-eyebrow">PATIENT &amp; OUTPATIENT SERVICES</span>
            <h2>Quality Healthcare, Seamless Digital Access</h2>
            <p>
              Sign in to your PCT-HIMS Patient Portal using your Universal Hospital ID (UHID) or
              registered phone number to book OPD appointments, view clinical summaries, download
              laboratory PDFs, and pay hospital bills online.
            </p>

            <div className="hero-highlights">
              <div className="hero-stat-box">
                <strong>{departments.length || PUBLIC_DEPARTMENTS.length}</strong>
                <span>Clinical Departments</span>
              </div>
              <div className="hero-stat-box">
                <strong>24×7</strong>
                <span>LIMS Diagnostics</span>
              </div>
              <div className="hero-stat-box">
                <strong>Instant</strong>
                <span>Online Bill Pay</span>
              </div>
            </div>

            <div
              style={{
                marginTop: 20,
                padding: 14,
                borderRadius: "var(--radius-md)",
                background: "rgba(255,255,255,0.85)",
                border: "1px solid var(--border)",
                fontSize: 13,
                color: "var(--txt-muted)",
              }}
            >
              <strong style={{ color: "var(--txt-main)" }}>New Patient?</strong> Please visit the
              Hospital Reception Desk to receive your UHID (`HIMS-YYYY-NNNNN`). Once registered,
              sign in here anytime.
            </div>
          </div>

          {/* Patient Login Card */}
          <div className="panel-card">
            <div className="panel-header" style={{ marginBottom: 14 }}>
              <div>
                <h2>Patient Portal Sign In</h2>
                <p className="panel-sub">
                  Verify using your UHID or Phone and Date of Birth.
                </p>
              </div>
            </div>

            {error && <div className="alert-banner is-err">{error}</div>}

            <form
              onSubmit={handlePatientLogin}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div className="field-group">
                <label className="field-label">
                  UHID or Registered Phone <span className="req">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. HIMS-YYYY-NNNNN or 10-digit phone"
                />
              </div>

              <div className="field-group">
                <label className="field-label">
                  Verification (DOB YYYY-MM-DD) <span className="req">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={verification}
                  onChange={(e) => setVerification(e.target.value)}
                  placeholder="YYYY-MM-DD"
                />
              </div>

              <button type="submit" className="btn btn-teal btn-lg" disabled={submitting}>
                {submitting ? "Verifying..." : "Sign In to Patient Portal"}
              </button>
            </form>
          </div>
        </section>

        {/* Clinical Departments Overview */}
        <section className="panel-card">
          <div className="panel-header">
            <div>
              <h2>Clinical Departments</h2>
              <p className="panel-sub">
                {isAuthenticated
                  ? "Live departments and available doctors from your authenticated session."
                  : "Hospital outpatient specialties. Sign in to view live doctor schedules & book OPD tokens."}
              </p>
            </div>
          </div>

          {isAuthenticated && departments.length > 0 ? (
            <div className="dept-grid">
              {departments.map((dept) => {
                const deptDocs = doctors.filter(
                  (d) => String(d.department_id) === String(dept.id) && d.is_available
                );
                return (
                  <div key={dept.id} className="dept-card">
                    <div className="dept-card-header">
                      <span className="dept-code">{dept.code}</span>
                      <h3>{dept.name}</h3>
                    </div>
                    <p style={{ margin: "0 0 10px", fontSize: 12, color: "var(--txt-muted)" }}>
                      {deptDocs.length} Available Doctor{deptDocs.length === 1 ? "" : "s"}
                    </p>
                    {deptDocs.map((doc) => (
                      <div key={doc.id} className="doc-row">
                        <div>
                          <strong>{doc.full_name}</strong>
                          <div className="sub-detail">{doc.specialization || dept.name}</div>
                        </div>
                        <StatusBadge status="available" label="Available" />
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="dept-grid">
              {PUBLIC_DEPARTMENTS.map((dept) => (
                <div key={dept.code} className="dept-card">
                  <div className="dept-card-header">
                    <span className="dept-code">{dept.code}</span>
                    <h3>{dept.name}</h3>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--txt-muted)", lineHeight: 1.5 }}>
                    {dept.desc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
