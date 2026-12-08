import { useCallback, useEffect, useState } from "react";
import { PortalLayout } from "../../components/common/PortalLayout";
import { StatCard } from "../../components/common/StatCard";
import { StatusBadge } from "../../components/common/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import { generateUUID, ROLES, STAFF_ROLES } from "../../types";

const NAV_GROUPS = [
  {
    label: "Administration",
    items: [
      { key: "dashboard", label: "Admin Overview", icon: "dashboard" },
      { key: "staff", label: "Staff & Admins", icon: "shield" },
      { key: "departments", label: "Departments & Roster", icon: "building" },
    ],
  },
];

export function AdminPortal({ navigate }) {
  const { user: adminUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("staff");
  const [loading, setLoading] = useState(true);

  const [staffList, setStaffList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showInactiveDoctors, setShowInactiveDoctors] = useState(false);
  const [patientsCount, setPatientsCount] = useState(0);
  const [appointmentsCount, setAppointmentsCount] = useState(0);

  const [toast, setToast] = useState(null);
  const showToast = (text, err = false) => {
    setToast({ text, err });
    setTimeout(() => setToast(null), 3500);
  };

  const [staffForm, setStaffForm] = useState({
    role: ROLES.DOCTOR,
    username: "",
    full_name: "",
    email: "",
    password: "",
    department_id: "",
    specialization: "",
  });
  const [creatingStaff, setCreatingStaff] = useState(false);

  const [deptForm, setDeptForm] = useState({ name: "", code: "" });
  const [creatingDept, setCreatingDept] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [staff, depts, docs, pts, appts] = await Promise.all([
        api.getStaff(),
        api.getDepartments(),
        api.getDoctors({ includeInactive: "true" }),
        api.getPatients("", 100),
        api.getAppointments(),
      ]);
      setStaffList(staff || []);
      setDepartments(depts || []);
      setDoctors(docs || []);
      setPatientsCount(pts.length);
      setAppointmentsCount(appts.length);
      if (depts.length > 0 && !staffForm.department_id) {
        setStaffForm((prev) => ({ ...prev, department_id: depts[0].id }));
      }
    } catch (err) {
      showToast(err.message || "Failed to load admin data.", true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  async function handleCreateStaff(e) {
    e.preventDefault();
    if (!/^[A-Za-z0-9._-]{3,60}$/.test(staffForm.username.trim())) {
      return showToast("Username must be 3-60 chars (letters, numbers, ., _, -).", true);
    }
    if (!staffForm.full_name.trim() || staffForm.password.length < 6) {
      return showToast("Full name and password (min 6 chars) are required.", true);
    }

    try {
      setCreatingStaff(true);
      let doctorId = null;

      if (staffForm.role === ROLES.DOCTOR) {
        if (!staffForm.department_id) {
          return showToast("Please select a department for the Doctor.", true);
        }
        const createdDoc = await api.createDoctor({
          user_id: generateUUID(),
          full_name: staffForm.full_name,
          specialization: staffForm.specialization,
          department_id: staffForm.department_id,
          is_available: true,
        });
        doctorId = createdDoc.id;
      }

      const createdStaff = await api.createStaff({
        username: staffForm.username,
        email: staffForm.email,
        full_name: staffForm.full_name,
        role: staffForm.role,
        password: staffForm.password,
        doctor_id: doctorId,
        department_id: staffForm.role === ROLES.DOCTOR ? staffForm.department_id : null,
      });

      showToast(
        `Created ${createdStaff.role} "${createdStaff.full_name}" (${createdStaff.username}) on backend!`
      );
      setStaffForm((prev) => ({
        ...prev,
        username: "",
        full_name: "",
        email: "",
        password: "",
        specialization: "",
      }));
      loadAdminData();
    } catch (err) {
      showToast(err.message || "Failed to create staff account.", true);
    } finally {
      setCreatingStaff(false);
    }
  }

  async function handleDeleteStaff(acc) {
    try {
      await api.deleteStaff(acc.id);
      if (acc.role === ROLES.DOCTOR && acc.doctor_id) {
        try {
          await api.deleteDoctor(acc.doctor_id);
        } catch {
          /* ignore if already deactivated */
        }
      }
      showToast(`Deactivated ${acc.role} "${acc.full_name}" on backend.`);
      loadAdminData();
    } catch (err) {
      showToast(err.message || "Could not deactivate account.", true);
    }
  }

  async function handleDeleteBackendDoctor(doc) {
    try {
      await api.deleteDoctor(doc.id);
      const matchingStaff = staffList.find(
        (s) => String(s.doctor_id) === String(doc.id)
      );
      if (matchingStaff) {
        try {
          await api.deleteStaff(matchingStaff.id);
        } catch {
          /* ignore */
        }
      }
      showToast(`Deactivated doctor "${doc.full_name}" on backend.`);
      loadAdminData();
    } catch (err) {
      showToast(err.message || "Failed to deactivate doctor.", true);
    }
  }

  async function handleCreateDepartment(e) {
    e.preventDefault();
    if (!deptForm.name.trim() || !deptForm.code.trim()) {
      return showToast("Department name and code are required.", true);
    }
    try {
      setCreatingDept(true);
      const created = await api.createDepartment(deptForm);
      setDepartments((prev) => [...prev, created]);
      setDeptForm({ name: "", code: "" });
      showToast(`Department ${created.name} (${created.code}) added.`);
    } catch (err) {
      showToast(err.message || "Failed to add department.", true);
    } finally {
      setCreatingDept(false);
    }
  }

  async function handleToggleDoctorAvailability(doc) {
    try {
      const updated = await api.updateDoctor(doc.id, {
        is_available: !doc.is_available,
        is_active: true,
      });
      if (updated) {
        setDoctors((prev) =>
          prev.map((d) => (String(d.id) === String(doc.id) ? { ...d, ...updated } : d))
        );
        showToast(`${doc.full_name} marked ${!doc.is_available ? "Available" : "On Leave"}.`);
      }
    } catch (err) {
      showToast(err.message || "Failed to update doctor.", true);
    }
  }

  const doctorAccountsCount = staffList.filter((s) => s.role === ROLES.DOCTOR).length;
  const receptionistAccountsCount = staffList.filter(
    (s) => s.role === ROLES.RECEPTIONIST
  ).length;

  return (
    <PortalLayout
      portalName="Admin Portal"
      roleLabel="Admin"
      navGroups={NAV_GROUPS}
      activeKey={activeTab}
      onSelectNav={setActiveTab}
      user={adminUser}
      onLogout={() => {
        logout();
        navigate("/staff-login");
      }}
      title="Hospital Administration"
      subtitle="Live Staff Directory (/api/admin/staff) & OPD Roster (/api/opd/doctors)"
    >
      {loading ? (
        <div className="panel-card empty-state">Loading administration panel...</div>
      ) : (
        <>
          {activeTab === "dashboard" && (
            <>
              <div className="kpi-grid">
                <StatCard
                  label="Active Doctors"
                  value={doctors.filter((d) => d.is_active !== false).length}
                  note={`${doctorAccountsCount} doctor login accounts`}
                  icon="stethoscope"
                  tone="blue"
                />
                <StatCard
                  label="Receptionists"
                  value={receptionistAccountsCount}
                  note={`${staffList.length} total staff users`}
                  icon="users"
                  tone="teal"
                />
                <StatCard
                  label="Departments"
                  value={departments.length}
                  note="Active clinical departments"
                  icon="building"
                  tone="purple"
                />
                <StatCard
                  label="Patients & Visits"
                  value={patientsCount}
                  note={`${appointmentsCount} total appointments`}
                  icon="activity"
                  tone="amber"
                />
              </div>

              <div className="panel-card">
                <div className="panel-header">
                  <div>
                    <h2>Quick Actions</h2>
                    <p className="panel-sub">Provision staff logins and manage hospital departments</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setActiveTab("staff")}
                  >
                    + Add New Staff / Admin
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === "staff" && (
            <div className="grid-3-1">
              <section className="panel-card">
                <div className="panel-header">
                  <div>
                    <h2>Staff &amp; Admin Accounts</h2>
                    <p className="panel-sub">
                      Live from PostgreSQL `staff_users` table via `/api/admin/staff`
                    </p>
                  </div>
                </div>
                <div className="table-wrapper">
                  <table className="hims-table">
                    <thead>
                      <tr>
                        <th>Name &amp; Username</th>
                        <th>Role</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staffList.map((acc) => {
                        const isSelf = acc.id === adminUser?.id;
                        return (
                          <tr key={acc.id}>
                            <td>
                              <strong>{acc.full_name}</strong>
                              <div className="sub-detail">
                                {acc.username} {isSelf ? "· (You)" : ""}
                              </div>
                            </td>
                            <td>
                              <span
                                className={`role-badge ${
                                  acc.role === ROLES.ADMIN
                                    ? "is-purple"
                                    : acc.role === ROLES.RECEPTIONIST
                                    ? "is-teal"
                                    : ""
                                }`}
                              >
                                {acc.role}
                              </span>
                            </td>
                            <td>{acc.email || "—"}</td>
                            <td>{acc.department?.name || acc.doctor?.specialization || "—"}</td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-xs btn-danger-outline"
                                disabled={isSelf}
                                title={
                                  isSelf
                                    ? "Cannot deactivate your own active Admin session"
                                    : `Deactivate ${acc.role}`
                                }
                                onClick={() => handleDeleteStaff(acc)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-header">
                  <div>
                    <h2>Add Staff / Admin</h2>
                    <p className="panel-sub">Creates user in `/api/admin/staff`</p>
                  </div>
                </div>

                <form
                  onSubmit={handleCreateStaff}
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <div className="field-group">
                    <label className="field-label">Role</label>
                    <select
                      value={staffForm.role}
                      onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                    >
                      {STAFF_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r.replace("_", " ").toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group">
                    <label className="field-label">
                      Username <span className="req">*</span>
                    </label>
                    <input
                      required
                      value={staffForm.username}
                      onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })}
                      placeholder={
                        staffForm.role === ROLES.DOCTOR
                          ? "DOC-OPD-104"
                          : staffForm.role === ROLES.ADMIN
                          ? "EMP-ADM-002"
                          : "REC-FDK-103"
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label">
                      Full Name <span className="req">*</span>
                    </label>
                    <input
                      required
                      value={staffForm.full_name}
                      onChange={(e) => setStaffForm({ ...staffForm, full_name: e.target.value })}
                      placeholder={staffForm.role === ROLES.DOCTOR ? "Dr. Rohan Mehta" : "Riya Kapoor"}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label">Email</label>
                    <input
                      type="email"
                      value={staffForm.email}
                      onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                      placeholder="staff@hims.hospital"
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label">
                      Password <span className="req">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={staffForm.password}
                      onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                      placeholder="Minimum 6 characters"
                    />
                  </div>

                  {staffForm.role === ROLES.DOCTOR && (
                    <>
                      <div className="field-group">
                        <label className="field-label">
                          Department <span className="req">*</span>
                        </label>
                        <select
                          value={staffForm.department_id}
                          onChange={(e) =>
                            setStaffForm({ ...staffForm, department_id: e.target.value })
                          }
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.code})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field-group">
                        <label className="field-label">Specialization</label>
                        <input
                          value={staffForm.specialization}
                          onChange={(e) =>
                            setStaffForm({ ...staffForm, specialization: e.target.value })
                          }
                          placeholder="e.g. Cardiology"
                        />
                      </div>
                    </>
                  )}

                  <button type="submit" className="btn btn-primary" disabled={creatingStaff}>
                    {creatingStaff ? "Creating..." : `Add ${staffForm.role.replace("_", " ")}`}
                  </button>
                </form>
              </section>
            </div>
          )}

          {activeTab === "departments" && (
            <div className="grid-3-1">
              <section className="panel-card">
                <div className="panel-header">
                  <div>
                    <h2>Doctors &amp; Departments</h2>
                    <p className="panel-sub">Live backend roster (`/api/opd/doctors`)</p>
                  </div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 12.5,
                      color: "var(--txt-muted)",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={showInactiveDoctors}
                      onChange={(e) => setShowInactiveDoctors(e.target.checked)}
                    />
                    Show Inactive / On-Leave
                  </label>
                </div>
                <div className="table-wrapper">
                  <table className="hims-table">
                    <thead>
                      <tr>
                        <th>Doctor</th>
                        <th>Department</th>
                        <th>Specialization</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doctors
                        .filter((d) => showInactiveDoctors || (d.is_active !== false && d.is_available))
                        .map((d) => (
                          <tr key={d.id}>
                            <td><strong>{d.full_name}</strong></td>
                            <td>{d.department_name}</td>
                            <td>{d.specialization || "—"}</td>
                            <td>
                              <StatusBadge
                                status={d.is_active === false ? "cancelled" : d.is_available ? "available" : "no_show"}
                                label={d.is_active === false ? "Deactivated" : d.is_available ? "Available" : "On Leave"}
                              />
                            </td>
                            <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <button
                                type="button"
                                className="btn btn-xs btn-outline"
                                onClick={() => handleToggleDoctorAvailability(d)}
                              >
                                {d.is_available ? "Set On Leave" : "Set Available"}
                              </button>
                              {d.is_active !== false && (
                                <button
                                  type="button"
                                  className="btn btn-xs btn-danger-outline"
                                  onClick={() => handleDeleteBackendDoctor(d)}
                                >
                                  Delete
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-header">
                  <div>
                    <h2>Add Department</h2>
                    <p className="panel-sub">POST /api/opd/departments</p>
                  </div>
                </div>
                <form
                  onSubmit={handleCreateDepartment}
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <div className="field-group">
                    <label className="field-label">Department Name</label>
                    <input
                      required
                      value={deptForm.name}
                      onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                      placeholder="e.g. Neurology"
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Code (auto-uppercased)</label>
                    <input
                      required
                      value={deptForm.code}
                      onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                      placeholder="e.g. NEUR"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={creatingDept}>
                    {creatingDept ? "Saving..." : "Create Department"}
                  </button>
                </form>
              </section>
            </div>
          )}
        </>
      )}

      {toast && (
        <div className={`toast-notification ${toast.err ? "is-err" : ""}`}>{toast.text}</div>
      )}
    </PortalLayout>
  );
}
