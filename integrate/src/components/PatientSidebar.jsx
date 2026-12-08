import { Icon } from "./Icon.jsx";
import "./PatientSidebar.css";

const navigation = [
  { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
  { label: "My Appointments", path: "/appointments", icon: "calendar" },
  { label: "Medical History", path: "/medical-history", icon: "clipboard" },
  { label: "Prescriptions", path: "/prescriptions", icon: "prescription" },
  { label: "Lab Reports", path: "/lab-reports", icon: "flask" },
  { label: "Bills & Payments", path: "/billing", icon: "receipt" },
  { label: "My Profile", path: "/profile", icon: "user" },
];

function PatientSidebar({
  activePath,
  navigate,
  onLogout,
  mobileMenuOpen = false,
  setMobileMenuOpen = () => {},
}) {
  function handleNavigation(path) {
    navigate(path);
    setMobileMenuOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className={`sidebar-backdrop ${mobileMenuOpen ? "is-visible" : ""}`}
        aria-label="Close navigation menu"
        onClick={() => setMobileMenuOpen(false)}
        tabIndex={mobileMenuOpen ? 0 : -1}
      />
      <aside className={`patient-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        <a className="sidebar-brand" href="/dashboard" onClick={(event) => {
          event.preventDefault();
          handleNavigation("/dashboard");
        }}>
          <span className="sidebar-brand-mark">+</span>
          <span><strong>PCT-HIMS</strong><small>Patient Portal</small></span>
        </a>

        <div className="sidebar-section-label">MENU</div>
        <nav className="sidebar-navigation" aria-label="Patient navigation">
          {navigation.map((item) => {
            const isActive = activePath === item.path;
            return (
              <button
                className={`sidebar-link ${isActive ? "active" : ""}`}
                type="button"
                key={item.path}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleNavigation(item.path)}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
                {isActive && <span className="active-indicator" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-patient">
            <span className="patient-avatar">JD</span>
            <span className="patient-identity"><strong>Jordan Davis</strong><small>Patient account</small></span>
          </div>
          <button type="button" className="sidebar-link logout-link" onClick={onLogout}>
            <Icon name="logout" size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default PatientSidebar;
