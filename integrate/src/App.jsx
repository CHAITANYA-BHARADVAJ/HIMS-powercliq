import { useEffect, useState } from "react";
import PatientSidebar from "./components/PatientSidebar.jsx";
import PatientDashboard from "./pages/PatientDashboard.jsx";
import "./App.css";

const sections = {
  "/appointments": { title: "My Appointments", description: "Your appointment history and upcoming visits will appear here." },
  "/medical-history": { title: "Medical History", description: "Your medical history will appear here." },
  "/prescriptions": { title: "Prescriptions", description: "Your prescriptions will appear here." },
  "/lab-reports": { title: "Lab Reports", description: "Your laboratory reports will appear here." },
  "/billing": { title: "Bills & Payments", description: "Your bills and payment information will appear here." },
  "/profile": { title: "My Profile", description: "Your patient profile will appear here." },
};

function LoginPage({ onLogin }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const trimmedIdentifier = identifier.trim();

    if (!trimmedIdentifier) {
      nextErrors.identifier = "Enter your email or username.";
    } else if (
      trimmedIdentifier.includes("@") &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedIdentifier)
    ) {
      nextErrors.identifier = "Enter a valid email address or username.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      onLogin();
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="brand-mark" aria-hidden="true"><span>+</span></div>
        <p className="brand-name">PCT-HIMS</p>
        <h1 id="login-title">Patient Portal</h1>
        <p className="login-subtitle">Sign in to access your healthcare portal.</p>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="identifier">Email or username</label>
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="Enter your email or username"
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                setErrors((current) => ({ ...current, identifier: "" }));
              }}
              aria-invalid={Boolean(errors.identifier)}
              aria-describedby={errors.identifier ? "identifier-error" : undefined}
            />
            {errors.identifier && (
              <p className="field-error" id="identifier-error" role="alert">{errors.identifier}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setErrors((current) => ({ ...current, password: "" }));
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && (
              <p className="field-error" id="password-error" role="alert">{errors.password}</p>
            )}
          </div>

          <button className="login-button" type="submit">Log in</button>
        </form>

        <p className="login-footer">Need help accessing your account? Contact the hospital.</p>
      </section>
    </main>
  );
}

function FutureSection({
  title,
  description,
  onLogout,
  activePath,
  navigate,
  mobileMenuOpen,
  setMobileMenuOpen,
}) {
  return (
    <div className="patient-shell">
      <PatientSidebar
        activePath={activePath}
        navigate={navigate}
        onLogout={onLogout}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />
      <main className="patient-main">
        <header className="dashboard-topbar">
          <button
            className="mobile-menu-button"
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
          >
            <span /><span /><span />
          </button>
          <span className="mobile-brand"><span className="mobile-brand-mark">+</span>PCT-HIMS</span>
          <div className="topbar-right">
            <span className="portal-status"><span /> Patient Portal</span>
            <span className="topbar-avatar">JD</span>
          </div>
        </header>
        <section className="future-page">
          <p className="eyebrow">PATIENT PORTAL</p>
          <h1>{title}</h1>
          <p>{description}</p>
          <span className="coming-soon">Page in preparation</span>
        </section>
      </main>
    </div>
  );
}

function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    function handlePopState() {
      setPath(window.location.pathname);
      setMobileMenuOpen(false);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);


  function navigate(nextPath) {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    setPath(nextPath);
    setMobileMenuOpen(false);
  }

  function logout() {
    navigate("/");
  }

  if (path === "/" || path === "/login") {
    return <LoginPage onLogin={() => navigate("/dashboard")} />;
  }

  if (path === "/dashboard") {
    return (
      <PatientDashboard
        activePath={path}
        navigate={navigate}
        onLogout={logout}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />
    );
  }

  const section = sections[path];
  if (section) {
    return <FutureSection {...section} onLogout={logout} activePath={path} navigate={navigate} mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />;
  }

  return <LoginPage onLogin={() => navigate("/dashboard")} />;
}

export default App;


