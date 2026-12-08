import { useEffect, useState } from "react";
import { Icon } from "../components/common/Icon";
import { StatusBadge } from "../components/common/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { BLOOD_GROUP_ENUM, GENDER_ENUM, ROLES, toDateString } from "../types";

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

  const [authMode, setAuthMode] = useState("login"); // "login" | "register"
  const [identifier, setIdentifier] = useState("");
  const [verification, setVerification] = useState("");
  const [regForm, setRegForm] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "male",
    blood_group: "",
    phone: "",
    email: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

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
    setSuccessMsg("");
    if (!identifier.trim() || !verification.trim()) {
      return setError("Enter your UHID or Phone, and Date of Birth or Phone to verify.");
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

  async function handlePatientRegister(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    if (!regForm.first_name.trim() || !regForm.last_name.trim()) {
      return setError("First name and Last name are required.");
    }
    if (!regForm.date_of_birth) {
      return setError("Date of birth is required.");
    }
    if (!/^\+?[0-9]{10,15}$/.test(regForm.phone.trim())) {
      return setError("Phone must be 10-15 digits (e.g. +919876543210).");
    }
    try {
      setSubmitting(true);
      const created = await api.createPatient(regForm);
      setSuccessMsg(`Registered! Your UHID is ${created.uhid}. Signing you in...`);
      await loginPatient({
        identifier: created.uhid,
        verification: regForm.date_of_birth,
      });
      navigate("/patient");
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setError(
          "Self-registration is currently restricted on the backend to Receptionist/Admin staff (401). Please sign in as Receptionist to register, or enable public patient registration on the backend."
        );
      } else {
        setError(err.message || "Patient registration failed.");
      }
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

            {isAuthenticated ? (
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
            ) : (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate("/staff-login")}
              >
                <Icon name="shield" size={16} />
                Staff Login (Admin / Doctor / Reception)
              </button>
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

          {/* Patient Login / Register Card */}
          <div className="panel-card">
            <div className="panel-header" style={{ marginBottom: 12 }}>
              <div>
                <h2>Patient Portal Access</h2>
                <p className="panel-sub">
                  Sign in with your UHID / Phone, or register as a new patient.
                </p>
              </div>
            </div>

            <div className="role-selector-tabs" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <button
                type="button"
                className={`role-tab-btn ${authMode === "login" ? "active" : ""}`}
                onClick={() => {
                  setAuthMode("login");
                  setError("");
                  setSuccessMsg("");
                }}
              >
                Patient Sign In
              </button>
              <button
                type="button"
                className={`role-tab-btn ${authMode === "register" ? "active" : ""}`}
                onClick={() => {
                  setAuthMode("register");
                  setError("");
                  setSuccessMsg("");
                }}
              >
                Register New Patient
              </button>
            </div>

            {error && <div className="alert-banner is-err">{error}</div>}
            {successMsg && <div className="alert-banner is-ok">{successMsg}</div>}

            {authMode === "login" ? (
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
                    placeholder="e.g. HIMS-2026-00001 or +919876543210"
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">
                    Verification (DOB YYYY-MM-DD or Phone) <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={verification}
                    onChange={(e) => setVerification(e.target.value)}
                    placeholder="e.g. 1990-05-15 or +919876543210"
                  />
                </div>

                <button type="submit" className="btn btn-teal btn-lg" disabled={submitting}>
                  {submitting ? "Verifying..." : "Sign In to Patient Portal"}
                </button>

                <div
                  style={{
                    padding: "10px 12px",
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
                  <span>Demo: HIMS-2026-00001 / DOB 1990-05-15</span>
                  <button
                    type="button"
                    className="btn btn-xs btn-outline"
                    onClick={() => {
                      setIdentifier("HIMS-2026-00001");
                      setVerification("1990-05-15");
                      setError("");
                    }}
                  >
                    Fill Demo
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handlePatientRegister}
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <div className="form-grid">
                  <div className="field-group">
                    <label className="field-label">First Name <span className="req">*</span></label>
                    <input
                      required
                      value={regForm.first_name}
                      onChange={(e) => setRegForm({ ...regForm, first_name: e.target.value })}
                      placeholder="First name"
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Last Name <span className="req">*</span></label>
                    <input
                      required
                      value={regForm.last_name}
                      onChange={(e) => setRegForm({ ...regForm, last_name: e.target.value })}
                      placeholder="Last name"
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Date of Birth <span className="req">*</span></label>
                    <input
                      type="date"
                      required
                      max={toDateString(new Date())}
                      value={regForm.date_of_birth}
                      onChange={(e) => setRegForm({ ...regForm, date_of_birth: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Gender</label>
                    <select
                      value={regForm.gender}
                      onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                    >
                      {GENDER_ENUM.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group">
                    <label className="field-label">Phone <span className="req">*</span></label>
                    <input
                      type="tel"
                      required
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      placeholder="+919876543210"
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Blood Group</label>
                    <select
                      value={regForm.blood_group}
                      onChange={(e) => setRegForm({ ...regForm, blood_group: e.target.value })}
                    >
                      <option value="">Select</option>
                      {BLOOD_GROUP_ENUM.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group full-span">
                    <label className="field-label">Email (optional)</label>
                    <input
                      type="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      placeholder="patient@example.com"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-teal btn-lg" disabled={submitting}>
                  {submitting ? "Registering..." : "Register & Enter Patient Portal"}
                </button>
              </form>
            )}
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
