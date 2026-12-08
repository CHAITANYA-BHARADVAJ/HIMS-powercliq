import { Icon } from "../components/Icon.jsx";
import PatientSidebar from "../components/PatientSidebar.jsx";
import "./PatientDashboard.css";

const sampleSummary = [
  { label: "Upcoming Appointments", value: "1", note: "Next visit: 28 Oct", icon: "calendar", path: "/appointments", tone: "teal" },
  { label: "Lab Reports", value: "2", note: "1 recently published", icon: "flask", path: "/lab-reports", tone: "blue" },
  { label: "Prescriptions", value: "3", note: "View your active prescriptions", icon: "prescription", path: "/prescriptions", tone: "violet" },
  { label: "Pending Bills", value: "1", note: "Needs your attention", icon: "receipt", path: "/billing", tone: "amber" },
];

const upcomingAppointment = {
  doctor: "Dr. Meera Shah",
  department: "Cardiology",
  date: "Wednesday, 28 October 2026",
  time: "10:30 AM",
  status: "Confirmed",
};

const recentActivity = [
  { title: "Consultation completed", detail: "General Medicine · 19 Oct 2026", icon: "check", tone: "teal" },
  { title: "Laboratory report published", detail: "Complete Blood Count · 18 Oct 2026", icon: "flask", tone: "blue" },
  { title: "Prescription issued", detail: "Dr. Meera Shah · 18 Oct 2026", icon: "prescription", tone: "violet" },
];

function PatientDashboard({
  activePath,
  navigate,
  onLogout,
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

        <div className="dashboard-content">
          <div className="sample-data-note">
            <span className="sample-dot" />
            Demonstration view · All dashboard information is sample data
          </div>

          <section className="welcome-panel">
            <div className="welcome-copy">
              <p className="eyebrow">PATIENT OVERVIEW</p>
              <h1>Welcome to Your Patient Portal</h1>
              <p>View your appointments, health records, prescriptions, and billing information in one place.</p>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="welcome-orbit orbit-one" />
              <div className="welcome-orbit orbit-two" />
              <div className="welcome-cross">+</div>
              <div className="welcome-pulse"><Icon name="activity" size={34} strokeWidth={1.7} /></div>
            </div>
          </section>

          <section className="summary-section" aria-labelledby="summary-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">AT A GLANCE</p>
                <h2 id="summary-title">Your health summary</h2>
              </div>
            </div>
            <div className="summary-grid">
              {sampleSummary.map((item) => (
                <button
                  type="button"
                  className="summary-card"
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  aria-label={item.label + ": " + item.value + ". Open section"}
                >
                  <span className={"summary-icon " + item.tone}><Icon name={item.icon} size={20} /></span>
                  <span className="summary-label">{item.label}</span>
                  <span className="summary-value">{item.value}</span>
                  <span className="summary-note">{item.note}</span>
                  <span className="summary-link">View details <Icon name="arrow" size={15} /></span>
                </button>
              ))}
            </div>
          </section>

          <div className="dashboard-lower-grid">
            <section className="dashboard-panel appointment-panel" aria-labelledby="appointment-title">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">NEXT VISIT</p>
                  <h2 id="appointment-title">Upcoming appointment</h2>
                </div>
                <button className="text-link" type="button" onClick={() => navigate("/appointments")}>
                  All appointments <Icon name="arrow" size={15} />
                </button>
              </div>

              <div className="appointment-doctor">
                <span className="doctor-avatar">MS</span>
                <div><strong>{upcomingAppointment.doctor}</strong><span>{upcomingAppointment.department}</span></div>
                <span className="appointment-status"><span />{upcomingAppointment.status}</span>
              </div>

              <div className="appointment-details">
                <div><span className="detail-icon"><Icon name="calendar" size={17} /></span><span><small>Date</small><strong>{upcomingAppointment.date}</strong></span></div>
                <div><span className="detail-icon"><Icon name="clock" size={17} /></span><span><small>Time</small><strong>{upcomingAppointment.time}</strong></span></div>
              </div>
            </section>

            <section className="dashboard-panel activity-panel" aria-labelledby="activity-title">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">RECENT UPDATES</p>
                  <h2 id="activity-title">Recent activity</h2>
                </div>
              </div>
              <div className="activity-list">
                {recentActivity.map((activity) => (
                  <div className="activity-item" key={activity.title}>
                    <span className={"activity-icon " + activity.tone}><Icon name={activity.icon} size={17} /></span>
                    <span className="activity-copy"><strong>{activity.title}</strong><small>{activity.detail}</small></span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <footer className="dashboard-footer">PCT-HIMS Patient Portal <span>•</span> Demonstration data for academic project</footer>
        </div>
      </main>
    </div>
  );
}

export default PatientDashboard;
