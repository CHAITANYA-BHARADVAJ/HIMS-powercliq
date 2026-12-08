import { useCallback, useEffect, useMemo, useState } from "react";
import { PortalLayout } from "../../components/common/PortalLayout";
import { StatCard } from "../../components/common/StatCard";
import { StatusBadge } from "../../components/common/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import { BLOOD_GROUP_ENUM, GENDER_ENUM, toDateString, toTimestamptz } from "../../types";

const NAV_GROUPS = [
  {
    label: "Patient Menu",
    items: [
      { key: "dashboard", label: "Dashboard", icon: "dashboard" },
      { key: "appointments", label: "My Appointments", icon: "calendar" },
      { key: "history", label: "Medical History", icon: "clipboard" },
      { key: "prescriptions", label: "Prescriptions", icon: "prescription" },
      { key: "lab-reports", label: "Lab Reports", icon: "flask" },
      { key: "billing", label: "Bills & Payments", icon: "receipt" },
      { key: "profile", label: "My Profile", icon: "user" },
    ],
  },
];

const TIME_SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00"];

export function PatientPortal({ navigate }) {
  const { user: patient, logout, updatePatientSession } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [labOrders, setLabOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [billingSummary, setBillingSummary] = useState(null);

  const [toast, setToast] = useState(null);
  const showToast = (text, err = false) => {
    setToast({ text, err });
    setTimeout(() => setToast(null), 3500);
  };

  // Book appointment state
  const [bookForm, setBookForm] = useState({
    department_id: "",
    doctor_id: "",
    date: toDateString(new Date()),
    slot: "10:00",
    notes: "",
  });
  const [booking, setBooking] = useState(false);

  // Profile edit state
  const [profileForm, setProfileForm] = useState({
    phone: patient?.phone || "",
    email: patient?.email || "",
    address: patient?.address || "",
    blood_group: patient?.blood_group || "",
    gender: patient?.gender || "other",
    emergency_contact_name: patient?.emergency_contact_name || "",
    emergency_contact_phone: patient?.emergency_contact_phone || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadPatientData = useCallback(async () => {
    if (!patient?.id) return;
    setLoading(true);
    try {
      const [fullPt, appts, docs, depts, cons, labs, invs, summary] = await Promise.all([
        api.getPatientById(patient.id).catch(() => null),
        api.getAppointments({ patientId: patient.id }),
        api.getDoctors(),
        api.getDepartments(),
        api.getConsultations({ patientId: patient.id }),
        api.getLabOrders({ patientId: patient.id }),
        api.getInvoices({ patientId: patient.id }),
        api.getPatientBillingSummary(patient.id),
      ]);
      if (fullPt) {
        updatePatientSession(fullPt);
        setProfileForm({
          phone: fullPt.phone || "",
          email: fullPt.email || "",
          address: fullPt.address || "",
          blood_group: fullPt.blood_group || "",
          gender: fullPt.gender || "other",
          emergency_contact_name: fullPt.emergency_contact_name || "",
          emergency_contact_phone: fullPt.emergency_contact_phone || "",
        });
      }
      setAppointments(appts);
      setDoctors(docs);
      setDepartments(depts);
      setConsultations(cons);
      setLabOrders(labs);
      setInvoices(invs);
      setBillingSummary(summary);
      if (depts.length > 0 && !bookForm.department_id) {
        setBookForm((prev) => ({ ...prev, department_id: depts[0].id }));
      }
    } finally {
      setLoading(false);
    }
  }, [patient?.id]);

  useEffect(() => {
    loadPatientData();
  }, [loadPatientData]);

  const doctorMap = useMemo(
    () => new Map(doctors.map((d) => [String(d.id), d])),
    [doctors]
  );
  const deptMap = useMemo(
    () => new Map(departments.map((d) => [String(d.id), d])),
    [departments]
  );

  const upcomingAppointments = appointments.filter(
    (a) => a.status === "scheduled" || a.status === "checked_in" || a.status === "in_progress"
  );
  const nextVisit = upcomingAppointments[0] || null;

  const allPrescriptions = useMemo(() => {
    const rows = [];
    for (const c of consultations) {
      const items = c.prescriptions || c.prescription_items || [];
      for (const item of items) {
        rows.push({ ...item, consultation: c });
      }
    }
    return rows;
  }, [consultations]);

  const pendingBalance = useMemo(() => {
    if (billingSummary?.balance_due != null) return Number(billingSummary.balance_due);
    return invoices
      .filter((i) => i.status !== "cancelled" && i.status !== "paid")
      .reduce((acc, i) => acc + Number(i.balance_due ?? i.net_total ?? 0), 0);
  }, [billingSummary, invoices]);

  async function handleBookAppointment(e) {
    e.preventDefault();
    if (booking) return;
    if (!bookForm.department_id) return showToast("Select a department.", true);

    const conflict = appointments.find(
      (a) =>
        a.date === bookForm.date &&
        a.slot === bookForm.slot &&
        (a.status === "scheduled" || a.status === "checked_in" || a.status === "in_progress")
    );
    if (conflict) {
      return showToast(
        `You already have an active appointment on ${bookForm.date} at ${bookForm.slot}. Please choose another slot.`,
        true
      );
    }

    try {
      setBooking(true);
      const created = await api.createAppointment({
        patient_id: patient.id,
        department_id: bookForm.department_id,
        doctor_id: bookForm.doctor_id || null,
        scheduled_at: toTimestamptz(bookForm.date, bookForm.slot),
        notes: bookForm.notes,
      });
      setAppointments((prev) => [created, ...prev]);
      setBookForm((prev) => ({ ...prev, notes: "" }));
      showToast(`Appointment booked! Token #${created.token_number || "Assigned"}`);
    } catch (err) {
      showToast(err.message || "Failed to book appointment.", true);
    } finally {
      setBooking(false);
    }
  }

  async function handleCancelAppointment(id) {
    try {
      await api.cancelAppointment(id);
      setAppointments((prev) =>
        prev.map((a) => (String(a.id) === String(id) ? { ...a, status: "cancelled" } : a))
      );
      showToast("Appointment cancelled.");
    } catch (err) {
      showToast(err.message || "Could not cancel appointment.", true);
    }
  }

  async function handleDownloadLabReport(orderId) {
    try {
      const res = await api.getLabReportDownloadUrl(orderId);
      if (res?.signedUrl) {
        window.open(res.signedUrl, "_blank", "noopener,noreferrer");
      } else {
        showToast("Report PDF is not uploaded yet.", true);
      }
    } catch (err) {
      showToast(err.message || "Report not available for download yet.", true);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const updated = await api.updatePatient(patient.id, profileForm);
      if (updated) updatePatientSession(updated);
      showToast("Profile updated successfully.");
    } catch (err) {
      showToast(err.message || "Failed to update profile.", true);
    } finally {
      setSavingProfile(false);
    }
  }

  const filteredDoctorsForBook = doctors.filter(
    (d) =>
      d.is_available &&
      (!bookForm.department_id || String(d.department_id) === String(bookForm.department_id))
  );

  return (
    <PortalLayout
      portalName="Patient Portal"
      roleLabel={`UHID: ${patient?.uhid || "Patient"}`}
      accentTeal
      navGroups={NAV_GROUPS}
      activeKey={activeTab}
      onSelectNav={setActiveTab}
      user={patient}
      onLogout={() => {
        logout();
        navigate("/");
      }}
      title="Patient Health Portal"
      subtitle={`Welcome back, ${patient?.full_name || "Patient"}`}
      topbarActions={
        <button type="button" className="btn btn-xs btn-outline" onClick={() => navigate("/")}>
          Hospital Home
        </button>
      }
    >
      {loading ? (
        <div className="panel-card empty-state">Loading your health records...</div>
      ) : (
        <>
          {activeTab === "dashboard" && (
            <>
              <div className="kpi-grid">
                <StatCard
                  label="Upcoming Appointments"
                  value={upcomingAppointments.length}
                  note={nextVisit ? `Next: ${nextVisit.date} at ${nextVisit.slot}` : "No upcoming visits"}
                  icon="calendar"
                  tone="teal"
                />
                <StatCard
                  label="Lab Orders"
                  value={labOrders.length}
                  note={`${labOrders.filter((l) => l.status === "delivered" || l.status === "resulted").length} reports ready`}
                  icon="flask"
                  tone="blue"
                />
                <StatCard
                  label="Prescriptions"
                  value={allPrescriptions.length}
                  note={`Across ${consultations.length} consultation(s)`}
                  icon="prescription"
                  tone="purple"
                />
                <StatCard
                  label="Balance Due"
                  value={`₹${pendingBalance.toFixed(2)}`}
                  note={`${invoices.length} total invoice(s)`}
                  icon="receipt"
                  tone="amber"
                />
              </div>

              <div className="grid-2">
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Next Upcoming Appointment</h2>
                      <p className="panel-sub">Your scheduled outpatient visit</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-xs btn-outline"
                      onClick={() => setActiveTab("appointments")}
                    >
                      Manage Appointments
                    </button>
                  </div>

                  {nextVisit ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <strong style={{ fontSize: 15 }}>
                            {doctorMap.get(String(nextVisit.doctor_id))?.full_name || "Assigned Doctor"}
                          </strong>
                          <div className="sub-detail">
                            {deptMap.get(String(nextVisit.department_id))?.name || "Outpatient"} · Token #{nextVisit.token_number || "—"}
                          </div>
                        </div>
                        <StatusBadge status={nextVisit.status} />
                      </div>
                      <div style={{ display: "flex", gap: 16, fontSize: 13, color: "var(--txt-muted)" }}>
                        <span>Date: <strong style={{ color: "var(--txt-main)" }}>{nextVisit.date}</strong></span>
                        <span>Time: <strong style={{ color: "var(--txt-main)" }}>{nextVisit.slot}</strong></span>
                      </div>
                    </div>
                  ) : (
                    <div className="empty-state">
                      No upcoming appointments.{" "}
                      <button
                        type="button"
                        className="btn btn-xs btn-teal"
                        onClick={() => setActiveTab("appointments")}
                      >
                        Book Now
                      </button>
                    </div>
                  )}
                </section>

                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Recent Consultations</h2>
                      <p className="panel-sub">Latest clinical summaries</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-xs btn-outline"
                      onClick={() => setActiveTab("history")}
                    >
                      View All
                    </button>
                  </div>
                  {consultations.length === 0 ? (
                    <div className="empty-state">No consultations recorded yet.</div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {consultations.slice(0, 3).map((c) => (
                        <div key={c.id} className="doc-row">
                          <div>
                            <strong>{c.diagnosis || c.chief_complaint || "OPD Consultation"}</strong>
                            <div className="sub-detail">
                              {new Date(c.created_at).toLocaleDateString()} ·{" "}
                              {doctorMap.get(String(c.doctor_id))?.full_name || "Doctor"}
                            </div>
                          </div>
                          <StatusBadge status={c.status || "completed"} />
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {activeTab === "appointments" && (
            <div className="grid-3-1">
              <section className="panel-card">
                <div className="panel-header">
                  <div>
                    <h2>My Appointments</h2>
                    <p className="panel-sub">All scheduled, completed, and cancelled visits</p>
                  </div>
                </div>
                {appointments.length === 0 ? (
                  <div className="empty-state">You have no appointments yet.</div>
                ) : (
                  <div className="table-wrapper">
                    <table className="hims-table">
                      <thead>
                        <tr>
                          <th>Token</th>
                          <th>Date &amp; Time</th>
                          <th>Department / Doctor</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map((a) => (
                          <tr key={a.id}>
                            <td><span className="token-pill">#{a.token_number || "—"}</span></td>
                            <td>
                              <strong>{a.date}</strong>
                              <div className="sub-detail">{a.slot}</div>
                            </td>
                            <td>
                              <strong>{deptMap.get(String(a.department_id))?.name || "Department"}</strong>
                              <div className="sub-detail">
                                {doctorMap.get(String(a.doctor_id))?.full_name || "Any Available"}
                              </div>
                            </td>
                            <td><StatusBadge status={a.status} /></td>
                            <td>
                              {a.status === "scheduled" && (
                                <button
                                  type="button"
                                  className="btn btn-xs btn-danger-outline"
                                  onClick={() => handleCancelAppointment(a.id)}
                                >
                                  Cancel
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="panel-card">
                <div className="panel-header">
                  <div>
                    <h2>Book Appointment</h2>
                    <p className="panel-sub">Auto-assigns OPD token</p>
                  </div>
                </div>
                <form onSubmit={handleBookAppointment} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="field-group">
                    <label className="field-label">Department</label>
                    <select
                      value={bookForm.department_id}
                      onChange={(e) =>
                        setBookForm({ ...bookForm, department_id: e.target.value, doctor_id: "" })
                      }
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group">
                    <label className="field-label">Doctor (Optional)</label>
                    <select
                      value={bookForm.doctor_id}
                      onChange={(e) => setBookForm({ ...bookForm, doctor_id: e.target.value })}
                    >
                      <option value="">Any Available Doctor</option>
                      {filteredDoctorsForBook.map((d) => (
                        <option key={d.id} value={d.id}>{d.full_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group">
                    <label className="field-label">Date</label>
                    <input
                      type="date"
                      min={toDateString(new Date())}
                      value={bookForm.date}
                      onChange={(e) => setBookForm({ ...bookForm, date: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label">Time Slot</label>
                    <select
                      value={bookForm.slot}
                      onChange={(e) => setBookForm({ ...bookForm, slot: e.target.value })}
                    >
                      {TIME_SLOTS.map((s) => {
                        const isBooked = appointments.some(
                          (a) =>
                            a.date === bookForm.date &&
                            a.slot === s &&
                            (a.status === "scheduled" ||
                              a.status === "checked_in" ||
                              a.status === "in_progress")
                        );
                        return (
                          <option key={s} value={s} disabled={isBooked}>
                            {isBooked ? `${s} (Already Booked)` : s}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="field-group">
                    <label className="field-label">Reason / Notes</label>
                    <textarea
                      rows={2}
                      value={bookForm.notes}
                      onChange={(e) => setBookForm({ ...bookForm, notes: e.target.value })}
                      placeholder="Brief symptoms or visit reason"
                    />
                  </div>
                  <button type="submit" className="btn btn-teal" disabled={booking}>
                    {booking ? "Booking..." : "Confirm Appointment"}
                  </button>
                </form>
              </section>
            </div>
          )}

          {activeTab === "history" && (
            <section className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Medical History &amp; Consultations</h2>
                  <p className="panel-sub">Clinical notes and diagnoses recorded by your doctors</p>
                </div>
              </div>
              {consultations.length === 0 ? (
                <div className="empty-state">No consultations found for your UHID.</div>
              ) : (
                <div className="table-wrapper">
                  <table className="hims-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Doctor</th>
                        <th>Chief Complaint</th>
                        <th>Diagnosis</th>
                        <th>Follow-up</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {consultations.map((c) => (
                        <tr key={c.id}>
                          <td>{new Date(c.created_at).toLocaleDateString()}</td>
                          <td>{doctorMap.get(String(c.doctor_id))?.full_name || "Doctor"}</td>
                          <td>{c.chief_complaint || "—"}</td>
                          <td><strong>{c.diagnosis || "—"}</strong></td>
                          <td>{c.follow_up_date || "—"}</td>
                          <td><StatusBadge status={c.status || "completed"} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === "prescriptions" && (
            <section className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>My Prescriptions</h2>
                  <p className="panel-sub">Medications prescribed during consultations</p>
                </div>
              </div>
              {allPrescriptions.length === 0 ? (
                <div className="empty-state">No prescriptions recorded yet.</div>
              ) : (
                <div className="table-wrapper">
                  <table className="hims-table">
                    <thead>
                      <tr>
                        <th>Medicine</th>
                        <th>Dosage</th>
                        <th>Frequency</th>
                        <th>Duration</th>
                        <th>Dispensed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allPrescriptions.map((p, idx) => (
                        <tr key={p.id || idx}>
                          <td><strong>{p.drug_name}</strong></td>
                          <td>{p.dosage || "—"}</td>
                          <td>{p.frequency || "—"}</td>
                          <td>{p.duration_days ? `${p.duration_days} days` : "—"}</td>
                          <td>
                            <StatusBadge
                              status={p.dispensed ? "completed" : "pending"}
                              label={p.dispensed ? "Dispensed" : "Pending"}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === "lab-reports" && (
            <section className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Laboratory Orders &amp; Reports</h2>
                  <p className="panel-sub">Track sample status and download published PDF reports</p>
                </div>
              </div>
              {labOrders.length === 0 ? (
                <div className="empty-state">No laboratory orders found.</div>
              ) : (
                <div className="table-wrapper">
                  <table className="hims-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Ordered Date</th>
                        <th>Report PDF</th>
                      </tr>
                    </thead>
                    <tbody>
                      {labOrders.map((order) => (
                        <tr key={order.id}>
                          <td><span className="uhid-badge">{String(order.id).slice(0, 8)}</span></td>
                          <td><StatusBadge status={order.priority || "routine"} /></td>
                          <td><StatusBadge status={order.status || "pending"} /></td>
                          <td>{new Date(order.created_at).toLocaleDateString()}</td>
                          <td>
                            {order.status === "delivered" || order.report_path ? (
                              <button
                                type="button"
                                className="btn btn-xs btn-primary"
                                onClick={() => handleDownloadLabReport(order.id)}
                              >
                                Download PDF
                              </button>
                            ) : (
                              <span className="sub-detail">In progress</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === "billing" && (
            <section className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Bills &amp; Payments</h2>
                  <p className="panel-sub">Outstanding balance: ₹{pendingBalance.toFixed(2)}</p>
                </div>
              </div>
              {invoices.length === 0 ? (
                <div className="empty-state">No invoices generated yet.</div>
              ) : (
                <div className="table-wrapper">
                  <table className="hims-table">
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Visit Date</th>
                        <th>Net Total</th>
                        <th>Paid</th>
                        <th>Balance</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((inv) => {
                        const due = Number(inv.balance_due ?? inv.summary?.balance_due ?? 0);
                        const canPay =
                          (inv.status === "issued" || inv.status === "partially_paid") && due > 0;
                        return (
                          <tr key={inv.id}>
                            <td>
                              <span className="uhid-badge">
                                {inv.invoice_number || String(inv.id).slice(0, 8)}
                              </span>
                            </td>
                            <td>{inv.visit_date || "—"}</td>
                            <td>₹{Number(inv.total_amount ?? inv.net_total ?? inv.summary?.total ?? 0).toFixed(2)}</td>
                            <td>₹{Number(inv.amount_paid ?? inv.summary?.amount_paid ?? 0).toFixed(2)}</td>
                            <td><strong>₹{due.toFixed(2)}</strong></td>
                            <td><StatusBadge status={inv.status || "draft"} /></td>
                            <td>
                              {canPay && inv.portal_token ? (
                                <button
                                  type="button"
                                  className="btn btn-xs btn-teal"
                                  onClick={() =>
                                    navigate(
                                      `/pay/${inv.id}?token=${encodeURIComponent(inv.portal_token)}`
                                    )
                                  }
                                >
                                  Pay Now
                                </button>
                              ) : canPay ? (
                                <button
                                  type="button"
                                  className="btn btn-xs btn-teal"
                                  onClick={() => navigate(`/pay/${inv.id}`)}
                                >
                                  Pay Now
                                </button>
                              ) : (
                                "—"
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === "profile" && (
            <section className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>My Profile</h2>
                  <p className="panel-sub">
                    UHID: {patient?.uhid} · Contact Reception to update demographics
                  </p>
                </div>
              </div>
              <div className="form-grid">
                <div className="field-group">
                  <label className="field-label">Full Name</label>
                  <input value={patient?.full_name || ""} disabled />
                </div>
                <div className="field-group">
                  <label className="field-label">Date of Birth</label>
                  <input value={patient?.date_of_birth || ""} disabled />
                </div>
                <div className="field-group">
                  <label className="field-label">Phone</label>
                  <input value={profileForm.phone} disabled />
                </div>
                <div className="field-group">
                  <label className="field-label">Email</label>
                  <input value={profileForm.email || "—"} disabled />
                </div>
                <div className="field-group">
                  <label className="field-label">Gender</label>
                  <input value={profileForm.gender || "—"} disabled style={{ textTransform: "capitalize" }} />
                </div>
                <div className="field-group">
                  <label className="field-label">Blood Group</label>
                  <input value={profileForm.blood_group || "—"} disabled />
                </div>
                <div className="field-group full-span">
                  <label className="field-label">Address</label>
                  <input value={profileForm.address || "—"} disabled />
                </div>
                <div className="field-group">
                  <label className="field-label">Emergency Contact Name</label>
                  <input value={profileForm.emergency_contact_name || "—"} disabled />
                </div>
                <div className="field-group">
                  <label className="field-label">Emergency Contact Phone</label>
                  <input value={profileForm.emergency_contact_phone || "—"} disabled />
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {toast && (
        <div className={`toast-notification ${toast.err ? "is-err" : ""}`}>{toast.text}</div>
      )}
    </PortalLayout>
  );
}
