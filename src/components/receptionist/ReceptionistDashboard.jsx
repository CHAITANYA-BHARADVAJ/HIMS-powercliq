import { useCallback, useEffect, useMemo, useState } from "react";
import { api, getConnectionStatus } from "../../services/api";
import "./ReceptionistDashboard.css";
import {
  BLOOD_GROUP_ENUM,
  calculateAge,
  GENDER_ENUM,
  STATUS_META,
  toDateString,
  toTimestamptz,
} from "../../types";

const pad = (n) => String(n).padStart(2, "0");
const SLOTS = [];
for (let h = 9; h < 17; h++) {
  for (const m of ["00", "30"]) {
    SLOTS.push(`${pad(h)}:${m}`);
  }
}

function mondayOf(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

function makeInitialPatientForm() {
  const rand = Math.floor(10000 + Math.random() * 90000);
  return {
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "female",
    blood_group: "",
    phone: "",
    email: "",
    address: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    uhid: `HIMS-2026-${rand}`,
    is_active: true,
  };
}

/* =========================================================================
   Modal: Register New Patient
   ========================================================================= */
function RegisterPatientModal({ isOpen, onClose, onRegisterSuccess, todayStr }) {
  const [formData, setFormData] = useState(makeInitialPatientForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const currentAge = calculateAge(formData.date_of_birth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      return setError("First name and Last name are required.");
    }
    if (!formData.phone.trim()) {
      return setError("Phone number is required.");
    }
    if (!formData.date_of_birth) {
      return setError("Date of birth is required.");
    }

    try {
      setSubmitting(true);
      const created = await api.createPatient(formData);
      onRegisterSuccess(created);
      setFormData(makeInitialPatientForm());
      onClose();
    } catch (err) {
      setError(err.message || "Failed to register patient.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Register New Patient</h3>
            <p className="modal-sub">Create Universal Hospital ID (UHID) record</p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {error && <div className="alert-banner is-err">{error}</div>}

        <form onSubmit={handleSubmit} className="patient-form">
          <div className="form-grid">
            <label className="field-group">
              <span className="field-label">
                UHID (Unique ID) <span className="req">*</span>
              </span>
              <input
                name="uhid"
                required
                value={formData.uhid}
                onChange={handleChange}
                placeholder="HIMS-2026-XXXXX"
              />
            </label>

            <label className="field-group">
              <span className="field-label">
                Phone Number <span className="req">*</span>
              </span>
              <input
                name="phone"
                type="tel"
                required
                pattern="[0-9+\s-]{7,15}"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
              />
            </label>

            <label className="field-group">
              <span className="field-label">
                First Name <span className="req">*</span>
              </span>
              <input
                name="first_name"
                required
                value={formData.first_name}
                onChange={handleChange}
                placeholder="First name"
              />
            </label>

            <label className="field-group">
              <span className="field-label">
                Last Name <span className="req">*</span>
              </span>
              <input
                name="last_name"
                required
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Last name"
              />
            </label>

            <label className="field-group">
              <span className="field-label">
                Date of Birth <span className="req">*</span>
                {currentAge !== null && (
                  <span className="age-badge"> ({currentAge} yrs)</span>
                )}
              </span>
              <input
                name="date_of_birth"
                type="date"
                required
                max={todayStr}
                value={formData.date_of_birth}
                onChange={handleChange}
              />
            </label>

            <label className="field-group">
              <span className="field-label">
                Gender <span className="req">*</span>
              </span>
              <select name="gender" value={formData.gender} onChange={handleChange}>
                {GENDER_ENUM.map((g) => (
                  <option key={g} value={g}>
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">Blood Group</span>
              <select
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
              >
                <option value="">Unknown / Not Tested</option>
                {BLOOD_GROUP_ENUM.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">Email Address</span>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="patient@email.com"
              />
            </label>
          </div>

          <label className="field-group" style={{ marginTop: 10 }}>
            <span className="field-label">Residential Address</span>
            <textarea
              name="address"
              rows={2}
              value={formData.address}
              onChange={handleChange}
              placeholder="Street, City, Postal Code"
            />
          </label>

          <div className="section-title">Emergency Contact Details</div>
          <div className="form-grid">
            <label className="field-group">
              <span className="field-label">Emergency Contact Name</span>
              <input
                name="emergency_contact_name"
                value={formData.emergency_contact_name}
                onChange={handleChange}
                placeholder="Relative / Guardian Name"
              />
            </label>

            <label className="field-group">
              <span className="field-label">Emergency Contact Phone</span>
              <input
                name="emergency_contact_phone"
                type="tel"
                value={formData.emergency_contact_phone}
                onChange={handleChange}
                placeholder="Phone number"
              />
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Registering…" : "Register Patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* =========================================================================
   Modal: Book New Appointment (Clean State & Accurate Slot Picker)
   ========================================================================= */
function BookAppointmentModal({
  onClose,
  patients,
  doctors,
  departments,
  initialDate,
  initialSlot,
  initialDoctorId,
  initialPatientId,
  onBookSuccess,
  existingAppointments,
  todayStr,
}) {
  const chosenDoctorId = initialDoctorId || doctors[0]?.id || "";
  const chosenDoc = doctors.find((d) => String(d.id) === String(chosenDoctorId));

  const [patientId, setPatientId] = useState(() => initialPatientId || patients[0]?.id || "");
  const [departmentId, setDepartmentId] = useState(() => chosenDoc?.department_id || "");
  const [doctorId, setDoctorId] = useState(() => chosenDoctorId);
  const [date, setDate] = useState(() => initialDate || todayStr);

  // Compute taken slots for this doctor and date
  const doctorDateAppts = existingAppointments.filter(
    (a) =>
      String(a.doctor_id) === String(doctorId || chosenDoctorId) &&
      a.date === (date || initialDate || todayStr) &&
      a.status !== "cancelled"
  );
  const takenSlots = new Set(doctorDateAppts.map((a) => a.slot));

  // Determine first free slot
  const freeSlots = SLOTS.filter((s) => s !== "13:00" && s !== "13:30" && !takenSlots.has(s));
  const initialSelectedSlot = initialSlot || freeSlots[0] || "09:00";

  const [slot, setSlot] = useState(initialSelectedSlot);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleDepartmentChange = (e) => {
    const deptId = e.target.value;
    setDepartmentId(deptId);
    const matchingDocs = doctors.filter((d) => !deptId || String(d.department_id) === String(deptId));
    if (matchingDocs.length > 0 && !matchingDocs.some((d) => String(d.id) === String(doctorId))) {
      setDoctorId(matchingDocs[0].id);
    }
  };

  const handleDoctorChange = (e) => {
    const docId = e.target.value;
    setDoctorId(docId);
    const doc = doctors.find((d) => String(d.id) === String(docId));
    if (doc?.department_id) {
      setDepartmentId(doc.department_id);
    }
  };

  const filteredDoctors = departmentId
    ? doctors.filter((d) => String(d.department_id) === String(departmentId))
    : doctors;

  const nextTokenNumber = doctorDateAppts.length + 1;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const targetPatientId = patientId || patients[0]?.id;
    const targetDoctorId = doctorId || doctors[0]?.id;
    const targetSlot = slot || initialSelectedSlot;

    if (!targetPatientId) return setError("Please select a patient.");
    if (!targetDoctorId) return setError("Please select a doctor.");
    if (!targetSlot) return setError("Please select a time slot.");

    const docObj = doctors.find((d) => String(d.id) === String(targetDoctorId));
    const targetDeptId = departmentId || docObj?.department_id || departments[0]?.id;

    const scheduled_at = toTimestamptz(date, targetSlot);

    try {
      setSubmitting(true);
      const appt = await api.createAppointment({
        patient_id: targetPatientId,
        doctor_id: targetDoctorId,
        department_id: targetDeptId,
        scheduled_at,
        status: "scheduled",
        token_number: nextTokenNumber,
        notes: notes.trim(),
      });
      onBookSuccess(appt);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to book appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Book Appointment</h3>
            <p className="modal-sub">Schedule an OP consultation for a specific time slot</p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {error && <div className="alert-banner is-err">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field-group">
              <span className="field-label">
                Patient <span className="req">*</span>
              </span>
              <select
                required
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              >
                <option value="">Select patient…</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name} ({p.uhid}) · {p.phone}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">Department</span>
              <select value={departmentId} onChange={handleDepartmentChange}>
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">
                Doctor <span className="req">*</span>
              </span>
              <select
                required
                value={doctorId}
                onChange={handleDoctorChange}
              >
                <option value="">Select doctor…</option>
                {filteredDoctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name} — {d.specialization} {!d.is_available ? "(Off)" : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">
                Appointment Date <span className="req">*</span>
              </span>
              <input
                type="date"
                required
                value={date}
                min={todayStr}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="slot-picker-header">
              <span className="field-label">
                Select Time Slot <span className="req">*</span>
              </span>
              <span className="slot-selected-display">
                Selected: <b>{slot}</b>
              </span>
            </div>

            <div className="slot-grid-picker">
              {SLOTS.map((s) => {
                if (s === "13:00" || s === "13:30") return null;
                const isTaken = takenSlots.has(s);
                const isSelected = slot === s;
                return (
                  <button
                    type="button"
                    key={s}
                    className={`slot-pill ${isSelected ? "is-selected" : ""} ${
                      isTaken ? "is-taken" : ""
                    }`}
                    onClick={() => setSlot(s)}
                  >
                    <span>{s}</span>
                    {isTaken && <small className="pill-taken-tag">Booked</small>}
                  </button>
                );
              })}
            </div>
            {takenSlots.has(slot) && (
              <p className="slot-warning">
                ⚠️ Slot <b>{slot}</b> already has an appointment booked for this doctor. Booking will add a concurrent appointment.
              </p>
            )}
          </div>

          <label className="field-group" style={{ marginTop: 14 }}>
            <span className="field-label">Reason for Visit / Chief Complaint</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Mild chest tightness, routine blood pressure check, fever for 2 days"
            />
          </label>

          <div className="token-preview">
            <span>Allocated Queue Token:</span>
            <strong>Token #{nextTokenNumber} ({slot})</strong>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Booking…" : `Confirm & Schedule at ${slot}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* =========================================================================
   Modal: Reschedule Appointment
   ========================================================================= */
function RescheduleModal({
  isOpen,
  onClose,
  appointment,
  patient,
  doctor,
  existingAppointments,
  todayStr,
  onRescheduleSuccess,
}) {
  const [date, setDate] = useState(() => appointment?.date || todayStr);
  const [slot, setSlot] = useState(() => appointment?.slot || "10:30");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !appointment) return null;

  const doctorDateAppts = existingAppointments.filter(
    (a) =>
      String(a.doctor_id) === String(appointment.doctor_id) &&
      a.date === date &&
      a.id !== appointment.id &&
      a.status !== "cancelled"
  );
  const takenSlots = new Set(doctorDateAppts.map((a) => a.slot));

  const handleReschedule = async (e) => {
    e.preventDefault();
    setError(null);
    if (!slot) return setError("Please select a time slot.");

    const scheduled_at = toTimestamptz(date, slot);

    try {
      setSubmitting(true);
      const updated = await api.rescheduleAppointment(appointment, scheduled_at);
      onRescheduleSuccess(appointment.id, updated);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to reschedule appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Reschedule Appointment</h3>
            <p className="modal-sub">
              Move <b>{patient?.full_name || "Patient"}</b> with <b>{doctor?.full_name || "Doctor"}</b> to a new time
            </p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {error && <div className="alert-banner is-err">{error}</div>}

        <form onSubmit={handleReschedule}>
          <div className="form-grid">
            <label className="field-group">
              <span className="field-label">Current Scheduled Time</span>
              <input
                disabled
                value={`${appointment.date} at ${appointment.slot} (Token #${appointment.token_number || "-"})`}
              />
            </label>

            <label className="field-group">
              <span className="field-label">
                New Date <span className="req">*</span>
              </span>
              <input
                type="date"
                required
                value={date}
                min={todayStr}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="slot-picker-header">
              <span className="field-label">
                Choose New Slot <span className="req">*</span>
              </span>
              <span className="slot-selected-display">
                New Time: <b>{slot}</b>
              </span>
            </div>

            <div className="slot-grid-picker">
              {SLOTS.map((s) => {
                if (s === "13:00" || s === "13:30") return null;
                const isTaken = takenSlots.has(s);
                const isSelected = slot === s;
                return (
                  <button
                    type="button"
                    key={s}
                    className={`slot-pill ${isSelected ? "is-selected" : ""} ${
                      isTaken ? "is-taken" : ""
                    }`}
                    onClick={() => setSlot(s)}
                  >
                    <span>{s}</span>
                    {isTaken && <small className="pill-taken-tag">Booked</small>}
                  </button>
                );
              })}
            </div>
            {takenSlots.has(slot) && (
              <p className="slot-warning">
                ⚠️ Slot <b>{slot}</b> already has a booking on {date}.
              </p>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Rescheduling…" : `Move Appointment to ${slot}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* =========================================================================
   Main Receptionist Dashboard Component
   ========================================================================= */
export default function ReceptionistDashboard({ onLogout, userName } = {}) {
  const [todayStr] = useState(() => toDateString(new Date()));
  const [todayDisplay] = useState(() =>
    new Date().toLocaleDateString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  );
  const [nowTime] = useState(() => Date.now());

  // Restore activeTab and selectedDoctorId across page reloads
  const [activeTab, setActiveTab] = useState(
    () => localStorage.getItem("hims_active_tab") || "queue"
  );
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    () => localStorage.getItem("hims_selected_doc_id") || ""
  );

  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [searchQuery, setSearchQuery] = useState("");
  const [pickedPatient, setPickedPatient] = useState(null);
  const [dragOverCell, setDragOverCell] = useState(null);
  const [toast, setToast] = useState(null);

  // Modals state
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [bookPrefill, setBookPrefill] = useState({});
  const [rescheduleTarget, setRescheduleTarget] = useState(null);

  const showToast = useCallback((text, err = false) => {
    setToast({ text, err });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    localStorage.setItem("hims_active_tab", tab);
  };

  const handleDoctorChange = (docId) => {
    setSelectedDoctorId(docId);
    localStorage.setItem("hims_selected_doc_id", docId);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pts, appts, docs, depts] = await Promise.all([
        api.getPatients(),
        api.getAppointments(),
        api.getDoctors(),
        api.getDepartments(),
      ]);
      setPatients(pts);
      setAppointments(appts);
      setDoctors(docs);
      setDepartments(depts);

      if (docs.length > 0) {
        const savedDocId = localStorage.getItem("hims_selected_doc_id");
        const docExists = docs.some((d) => String(d.id) === String(savedDocId));
        setSelectedDoctorId((prev) => {
          if (prev && docs.some((d) => String(d.id) === String(prev))) return prev;
          if (savedDocId && docExists) return savedDocId;
          // Prefer Dr. Priya Sharma if present or first doctor with appointments
          const priya = docs.find((d) => d.full_name?.toLowerCase().includes("priya"));
          return priya ? priya.id : docs[0].id;
        });
      }
    } catch (err) {
      showToast(err.message || "Failed to load clinic data", true);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [pts, appts, docs, depts] = await Promise.all([
          api.getPatients(),
          api.getAppointments(),
          api.getDoctors(),
          api.getDepartments(),
        ]);
        if (!mounted) return;
        setPatients(pts);
        setAppointments(appts);
        setDoctors(docs);
        setDepartments(depts);

        if (docs.length > 0) {
          const savedDocId = localStorage.getItem("hims_selected_doc_id");
          const docExists = docs.some((d) => String(d.id) === String(savedDocId));
          setSelectedDoctorId((prev) => {
            if (prev && docs.some((d) => String(d.id) === String(prev))) return prev;
            if (savedDocId && docExists) return savedDocId;
            const priya = docs.find((d) => d.full_name?.toLowerCase().includes("priya"));
            return priya ? priya.id : docs[0].id;
          });
        }
      } catch (err) {
        if (!mounted) return;
        showToast(err.message || "Failed to load clinic data", true);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  // Week days
  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        return d;
      }),
    [weekStart]
  );

  // Today's appointments for the queue view
  const todayAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.date === todayStr)
      .sort((a, b) => {
        if (a.token_number && b.token_number) return a.token_number - b.token_number;
        return (a.slot || "").localeCompare(b.slot || "");
      });
  }, [appointments, todayStr]);

  // Statistics
  const stats = useMemo(() => {
    const todayCount = todayAppointments.length;
    const checkedInCount = todayAppointments.filter((a) => a.status === "checked_in").length;
    const inProgressCount = todayAppointments.filter((a) => a.status === "in_progress").length;
    const completedCount = todayAppointments.filter((a) => a.status === "completed").length;
    const cancelledCount = todayAppointments.filter((a) => a.status === "cancelled").length;

    return {
      totalPatients: patients.length,
      todayCount,
      waitingQueue: checkedInCount,
      inProgressCount,
      completedCount,
      cancelledCount,
    };
  }, [patients, todayAppointments]);

  // Filtered patients for search
  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return patients;
    const q = searchQuery.toLowerCase();
    return patients.filter((p) =>
      `${p.full_name} ${p.uhid} ${p.phone} ${p.email || ""}`.toLowerCase().includes(q)
    );
  }, [patients, searchQuery]);

  // Helper getters
  const getPatient = (id) => patients.find((p) => String(p.id) === String(id));
  const getDoctor = (id) => doctors.find((d) => String(d.id) === String(id));

  // Return ALL appointments for a slot
  const getApptsAt = (date, slot) =>
    appointments.filter(
      (a) =>
        String(a.doctor_id) === String(selectedDoctorId) &&
        a.date === date &&
        a.slot === slot &&
        a.status !== "cancelled"
    );

  const isPast = (date, slot) => new Date(`${date}T${slot}:00`).getTime() < nowTime;

  /* --- Receptionist Queue Actions --- */
  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      const updated = await api.updateAppointmentStatus(appointmentId, newStatus);
      setAppointments((prev) =>
        prev.map((a) => (String(a.id) === String(appointmentId) ? { ...a, ...updated } : a))
      );
      showToast(`Appointment status changed to ${STATUS_META[newStatus]?.label || newStatus}`);
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await api.cancelAppointment(appointmentId);
      setAppointments((prev) =>
        prev.map((a) => (String(a.id) === String(appointmentId) ? { ...a, status: "cancelled" } : a))
      );
      showToast("Appointment has been cancelled.");
    } catch (err) {
      showToast(err.message, true);
    }
  };

  /* --- Drag & Drop Reschedule / Booking --- */
  const onDragStart = (e, payload) => {
    e.dataTransfer.setData("application/json", JSON.stringify(payload));
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e, date, slot) => {
    if (isPast(date, slot)) return;
    e.preventDefault();
    setDragOverCell(`${date}|${slot}`);
  };

  const onDrop = async (e, date, slot) => {
    e.preventDefault();
    setDragOverCell(null);
    let payload;
    try {
      payload = JSON.parse(e.dataTransfer.getData("application/json"));
    } catch {
      return;
    }

    if (payload.type === "patient") {
      setBookPrefill({
        initialDate: date,
        initialSlot: slot,
        initialDoctorId: selectedDoctorId,
        initialPatientId: payload.id,
      });
      setIsBookOpen(true);
    } else if (payload.type === "appointment") {
      const apptToMove = appointments.find((a) => a.id === payload.id);
      if (!apptToMove) return;

      try {
        const scheduled_at = toTimestamptz(date, slot);
        const updated = await api.rescheduleAppointment(apptToMove, scheduled_at, selectedDoctorId);
        setAppointments((prev) =>
          prev.map((a) => (String(a.id) === String(payload.id) ? { ...a, ...updated, date, slot } : a))
        );
        showToast(`Appointment moved to ${date} at ${slot}`);
      } catch (err) {
        showToast(err.message, true);
      }
    }
  };

  const handleCellClick = (date, slot) => {
    if (isPast(date, slot)) return;

    if (pickedPatient) {
      setBookPrefill({
        initialDate: date,
        initialSlot: slot,
        initialDoctorId: selectedDoctorId,
        initialPatientId: pickedPatient.id,
      });
      setPickedPatient(null);
      setIsBookOpen(true);
    } else {
      setBookPrefill({
        initialDate: date,
        initialSlot: slot,
        initialDoctorId: selectedDoctorId,
      });
      setIsBookOpen(true);
    }
  };

  const shiftWeek = (delta) => {
    const next = new Date(weekStart);
    next.setDate(next.getDate() + delta * 7);
    setWeekStart(next);
  };

  return (
    <div className="hims-layout">
      {/* ================= Header ================= */}
      <header className="hims-header">
        <div className="header-brand">
          <div className="hospital-logo">🏥</div>
          <div>
            <h1>PCT-HIMS <span className="portal-tag">Receptionist</span></h1>
            <p className="hospital-sub">Outpatient Registration & Appointment Desk</p>
          </div>
        </div>

        {/* Global Navigation Tabs */}
        <nav className="header-tabs">
          <button
            className={`tab-btn ${activeTab === "queue" ? "active" : ""}`}
            onClick={() => handleTabChange("queue")}
          >
            📋 Today’s Queue
            {stats.waitingQueue > 0 && <span className="queue-pill">{stats.waitingQueue}</span>}
          </button>
          <button
            className={`tab-btn ${activeTab === "calendar" ? "active" : ""}`}
            onClick={() => handleTabChange("calendar")}
          >
            📅 Doctor Schedules & Slots
          </button>
          <button
            className={`tab-btn ${activeTab === "patients" ? "active" : ""}`}
            onClick={() => handleTabChange("patients")}
          >
            👥 Patient Directory
          </button>
          <button
            className={`tab-btn ${activeTab === "doctors" ? "active" : ""}`}
            onClick={() => handleTabChange("doctors")}
          >
            🩺 Doctors & OPD
          </button>
        </nav>

        {/* Action Controls */}
        <div className="header-actions">
          <button
            className="btn btn-outline"
            onClick={() => {
              setBookPrefill({ initialDoctorId: selectedDoctorId });
              setIsBookOpen(true);
            }}
          >
            + Book Appointment
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setIsRegisterOpen(true)}
          >
            + Register Patient
          </button>
          {onLogout && (
            <button
              className="btn btn-outline"
              onClick={onLogout}
              title={userName ? `Signed in as ${userName}` : "Sign out"}
            >
              Sign Out
            </button>
          )}
        </div>
      </header>

      {/* Connection Indicator Bar */}
      <div className="status-strip">
        <div className="strip-left">
          <span className="live-dot" style={{ background: getConnectionStatus() ? "#10b981" : "#f59e0b" }} />
          <span>{getConnectionStatus() ? "Connected to Backend API" : "Working Mode: Local Database (Schema Compliant)"}</span>
        </div>
        <div className="strip-right">
          <span>Today: <b>{todayDisplay}</b></span>
        </div>
      </div>

      {/* ================= Main Content Body ================= */}
      <main className="hims-main">
        {/* ================= TAB 1: TODAY'S QUEUE & DESK ================= */}
        {activeTab === "queue" && (
          <div className="queue-view">
            {/* Stats Overview Bar */}
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-value">{stats.todayCount}</div>
                <div className="stat-label">Total Appointments Today</div>
              </div>
              <div className="stat-card stat-accent">
                <div className="stat-value">{stats.waitingQueue}</div>
                <div className="stat-label">Checked-In / Waiting</div>
              </div>
              <div className="stat-card stat-progress">
                <div className="stat-value">{stats.inProgressCount}</div>
                <div className="stat-label">In Consultation</div>
              </div>
              <div className="stat-card stat-complete">
                <div className="stat-value">{stats.completedCount}</div>
                <div className="stat-label">Completed Visits</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.totalPatients}</div>
                <div className="stat-label">Registered Patients</div>
              </div>
            </div>

            {/* Live Queue Table */}
            <div className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Today’s Outpatient Queue</h2>
                  <p className="panel-sub">
                    Manage patient arrival, mark check-ins, change timing/reschedule, and allocate tokens.
                  </p>
                </div>
                <div className="panel-actions">
                  <button className="btn btn-sm btn-outline" onClick={loadData}>
                    ↻ Refresh
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="empty-state">Loading appointments…</div>
              ) : todayAppointments.length === 0 ? (
                <div className="empty-state">
                  <p>No appointments booked for today yet.</p>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      setBookPrefill({ initialDoctorId: selectedDoctorId });
                      setIsBookOpen(true);
                    }}
                  >
                    + Book First Appointment
                  </button>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table className="hims-table">
                    <thead>
                      <tr>
                        <th>Token #</th>
                        <th>Slot Time</th>
                        <th>Patient (UHID & Name)</th>
                        <th>Age / Gender</th>
                        <th>Doctor & Specialization</th>
                        <th>Complaint / Notes</th>
                        <th>Status</th>
                        <th>Reception Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todayAppointments.map((appt) => {
                        const pt = getPatient(appt.patient_id);
                        const doc = getDoctor(appt.doctor_id);
                        const statusConfig = STATUS_META[appt.status] || {
                          label: appt.status,
                          color: "slate",
                        };

                        return (
                          <tr key={appt.id} className={`status-row-${appt.status}`}>
                            <td>
                              <span className="token-badge">
                                #{appt.token_number || "-"}
                              </span>
                            </td>
                            <td>
                              <div className="slot-time-cell">
                                <b>{appt.slot || "—"}</b>
                                <button
                                  className="btn-link-sm"
                                  title="Change appointment time slot"
                                  onClick={() => setRescheduleTarget(appt)}
                                >
                                  Reschedule
                                </button>
                              </div>
                            </td>
                            <td>
                              <div>
                                <b>{pt?.full_name || "Unknown Patient"}</b>
                                <div className="sub-detail">
                                  {pt?.uhid || appt.patient_id} · 📞 {pt?.phone || "—"}
                                </div>
                              </div>
                            </td>
                            <td>
                              {pt?.age !== "-" ? `${pt?.age} yrs` : "—"} /{" "}
                              <span style={{ textTransform: "capitalize" }}>
                                {pt?.gender || "—"}
                              </span>
                            </td>
                            <td>
                              <div>
                                <b>{doc?.full_name || "Doctor"}</b>
                                <div className="sub-detail">
                                  {doc?.department_name || doc?.specialization || "General"}
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="notes-text">
                                {appt.notes || "Routine consultation"}
                              </span>
                            </td>
                            <td>
                              <span className={`status-pill status-${statusConfig.color}`}>
                                {statusConfig.label}
                              </span>
                            </td>
                            <td>
                              <div className="action-buttons">
                                {appt.status === "scheduled" && (
                                  <>
                                    <button
                                      className="btn btn-xs btn-checkin"
                                      title="Patient arrived at desk"
                                      onClick={() => handleStatusChange(appt.id, "checked_in")}
                                    >
                                      ✓ Check In
                                    </button>
                                    <button
                                      className="btn btn-xs btn-ghost-danger"
                                      title="Mark patient did not show"
                                      onClick={() => handleStatusChange(appt.id, "no_show")}
                                    >
                                      No Show
                                    </button>
                                  </>
                                )}

                                {appt.status === "checked_in" && (
                                  <>
                                    <button
                                      className="btn btn-xs btn-primary"
                                      title="Doctor called patient in"
                                      onClick={() => handleStatusChange(appt.id, "in_progress")}
                                    >
                                      Call In ▶
                                    </button>
                                    <button
                                      className="btn btn-xs btn-ghost-danger"
                                      onClick={() => handleCancelAppointment(appt.id)}
                                    >
                                      Cancel
                                    </button>
                                  </>
                                )}

                                {appt.status === "in_progress" && (
                                  <button
                                    className="btn btn-xs btn-outline"
                                    onClick={() => handleStatusChange(appt.id, "completed")}
                                  >
                                    Complete Visit
                                  </button>
                                )}

                                {appt.status !== "cancelled" && appt.status !== "completed" && (
                                  <button
                                    className="btn btn-xs btn-ghost"
                                    title="Cancel booking"
                                    onClick={() => handleCancelAppointment(appt.id)}
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: DOCTOR SCHEDULES & CALENDAR ================= */}
        {activeTab === "calendar" && (
          <div className="calendar-layout">
            {/* Left Sidebar: Patients tray for drag-and-drop & quick search */}
            <aside className="calendar-patients-sidebar">
              <div className="sidebar-header">
                <h3>Registered Patients</h3>
                <button
                  className="btn btn-xs btn-primary"
                  onClick={() => setIsRegisterOpen(true)}
                >
                  + New
                </button>
              </div>

              <input
                className="search-input"
                placeholder="Search UHID, name, phone…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <p className="drag-hint">
                💡 <b>Drag</b> a patient onto a free slot to book, or <b>tap</b> patient then tap slot.
              </p>

              <div className="patient-drag-list">
                {filteredPatients.map((p) => {
                  const isPicked = pickedPatient?.id === p.id;
                  return (
                    <div
                      key={p.id}
                      draggable
                      className={`patient-drag-card ${isPicked ? "is-picked" : ""}`}
                      onDragStart={(e) => onDragStart(e, { type: "patient", id: p.id })}
                      onClick={() => setPickedPatient(isPicked ? null : p)}
                    >
                      <div className="patient-avatar">
                        {p.first_name?.[0] || "P"}
                      </div>
                      <div className="patient-info">
                        <strong>{p.full_name}</strong>
                        <small>
                          {p.uhid} · {p.age !== "-" ? `${p.age}y` : ""} · {p.gender}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* Right Area: Interactive Calendar Grid */}
            <section className="calendar-schedule-area">
              <div className="schedule-toolbar">
                <div className="doctor-select-group">
                  <label>Select Doctor:</label>
                  <select
                    value={selectedDoctorId}
                    onChange={(e) => handleDoctorChange(e.target.value)}
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.full_name} — {d.specialization} ({d.department_name})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="week-controls">
                  <button className="btn btn-sm btn-outline" onClick={() => shiftWeek(-1)}>
                    ‹ Previous
                  </button>
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => setWeekStart(mondayOf(new Date()))}
                  >
                    Current Week
                  </button>
                  <button className="btn btn-sm btn-outline" onClick={() => shiftWeek(1)}>
                    Next ›
                  </button>
                  <span className="week-label">
                    {weekDays[0].toLocaleDateString(undefined, { day: "numeric", month: "short" })} –{" "}
                    {weekDays[6].toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {pickedPatient && (
                <div className="booking-banner">
                  <span>
                    Booking slot for <b>{pickedPatient.full_name}</b> ({pickedPatient.uhid}). Click any slot below.
                  </span>
                  <button className="btn btn-xs btn-ghost" onClick={() => setPickedPatient(null)}>
                    Clear Selection
                  </button>
                </div>
              )}

              {/* Time Slot Matrix */}
              <div className="calendar-grid-container">
                <div className="calendar-grid">
                  <div className="grid-corner">Time</div>
                  {weekDays.map((d) => {
                    const dStr = toDateString(d);
                    const isToday = dStr === todayStr;
                    return (
                      <div key={dStr} className={`grid-day-head ${isToday ? "is-today" : ""}`}>
                        <span className="day-name">
                          {d.toLocaleDateString(undefined, { weekday: "short" })}
                        </span>
                        <span className="day-date">{d.getDate()}</span>
                      </div>
                    );
                  })}

                  {SLOTS.map((slot) => {
                    if (slot === "13:30") return null;
                    if (slot === "13:00") {
                      return (
                        <div key={slot} className="lunch-row">
                          <div className="slot-time">13:00</div>
                          <div className="lunch-banner">OPD Lunch Break (13:00 – 14:00)</div>
                        </div>
                      );
                    }

                    return (
                      <div key={slot} className="time-row">
                        <div className="slot-time">{slot}</div>
                        {weekDays.map((d) => {
                          const dateKey = toDateString(d);
                          const cellAppts = getApptsAt(dateKey, slot);
                          const past = isPast(dateKey, slot);
                          const cellKey = `${dateKey}|${slot}`;
                          const hasAppts = cellAppts.length > 0;
                          const isOver = dragOverCell === cellKey;

                          return (
                            <div
                              key={cellKey}
                              className={`slot-cell ${past ? "is-past" : ""} ${
                                !hasAppts && !past ? "is-free" : ""
                              } ${isOver ? "is-dragover" : ""}`}
                              onDragOver={(e) => onDragOver(e, dateKey, slot)}
                              onDragLeave={() => setDragOverCell(null)}
                              onDrop={(e) => onDrop(e, dateKey, slot)}
                              onClick={() => !past && handleCellClick(dateKey, slot)}
                            >
                              {hasAppts && (
                                <div className="slot-appts-stack">
                                  {cellAppts.map((appt) => {
                                    const pt = getPatient(appt.patient_id);
                                    return (
                                      <div
                                        key={appt.id}
                                        className={`appt-pill appt-status-${appt.status}`}
                                        draggable={!past}
                                        onDragStart={(e) => {
                                          e.stopPropagation();
                                          onDragStart(e, { type: "appointment", id: appt.id });
                                        }}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setRescheduleTarget(appt);
                                        }}
                                        title="Click to reschedule or manage"
                                      >
                                        <div className="appt-pill-top">
                                          <span className="appt-pill-token">
                                            #{appt.token_number || "T"}
                                          </span>
                                          <span className="appt-pill-name">
                                            {pt?.full_name || "Booked"}
                                          </span>
                                          <button
                                            className="appt-pill-del"
                                            title="Cancel Appointment"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleCancelAppointment(appt.id);
                                            }}
                                          >
                                            ×
                                          </button>
                                        </div>
                                        <div className="appt-pill-sub">
                                          {appt.notes ? appt.notes.slice(0, 22) : pt?.uhid}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {!hasAppts && !past && (
                                <span className="free-label">+ Free</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 3: PATIENT DIRECTORY ================= */}
        {activeTab === "patients" && (
          <div className="directory-view">
            <div className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Patient Master Directory</h2>
                  <p className="panel-sub">
                    Master records matching `patients` table (UHID, Demographics, Blood Group, Contacts).
                  </p>
                </div>
                <div className="panel-actions">
                  <input
                    className="search-input"
                    placeholder="Search by UHID, full name, phone…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: 280 }}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={() => setIsRegisterOpen(true)}
                  >
                    + Register Patient
                  </button>
                </div>
              </div>

              <div className="table-wrapper">
                <table className="hims-table">
                  <thead>
                    <tr>
                      <th>UHID</th>
                      <th>Patient Name</th>
                      <th>Age / DOB</th>
                      <th>Gender</th>
                      <th>Blood Group</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Emergency Contact</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatients.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <span className="uhid-badge">{p.uhid}</span>
                        </td>
                        <td>
                          <b>{p.full_name}</b>
                          {p.address && <div className="sub-detail">{p.address}</div>}
                        </td>
                        <td>
                          {p.age !== "-" ? `${p.age} yrs` : "—"}
                          <div className="sub-detail">{p.date_of_birth || "—"}</div>
                        </td>
                        <td>
                          <span style={{ textTransform: "capitalize" }}>
                            {p.gender || "—"}
                          </span>
                        </td>
                        <td>
                          {p.blood_group ? (
                            <span className="blood-badge">{p.blood_group}</span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <b>{p.phone}</b>
                        </td>
                        <td>{p.email || "—"}</td>
                        <td>
                          {p.emergency_contact_name ? (
                            <div>
                              <span>{p.emergency_contact_name}</span>
                              <div className="sub-detail">
                                {p.emergency_contact_phone || ""}
                              </div>
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <button
                            className="btn btn-xs btn-outline"
                            onClick={() => {
                              setBookPrefill({
                                initialPatientId: p.id,
                                initialDoctorId: selectedDoctorId,
                              });
                              setIsBookOpen(true);
                            }}
                          >
                            + Book OP
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: DOCTORS & DEPARTMENTS ================= */}
        {activeTab === "doctors" && (
          <div className="doctors-view">
            <div className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Clinical Departments & Doctor Directory</h2>
                  <p className="panel-sub">
                    Departments and doctors with availability status and OP scheduling.
                  </p>
                </div>
              </div>

              <div className="dept-grid">
                {departments.map((dept) => {
                  const deptDocs = doctors.filter(
                    (d) => String(d.department_id) === String(dept.id)
                  );
                  return (
                    <div key={dept.id} className="dept-card">
                      <div className="dept-card-header">
                        <span className="dept-code">{dept.code}</span>
                        <h3>{dept.name}</h3>
                      </div>
                      <div className="dept-doc-count">
                        {deptDocs.length} Active Doctor{deptDocs.length === 1 ? "" : "s"}
                      </div>

                      <div className="dept-doc-list">
                        {deptDocs.map((doc) => (
                          <div key={doc.id} className="doc-item">
                            <div>
                              <b>{doc.full_name}</b>
                              <div className="doc-spec">{doc.specialization}</div>
                            </div>
                            <span
                              className={`avail-badge ${
                                doc.is_available ? "is-avail" : "is-off"
                              }`}
                            >
                              {doc.is_available ? "Available" : "On Leave"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ================= Modals ================= */}
      <RegisterPatientModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        todayStr={todayStr}
        onRegisterSuccess={(newPt) => {
          setPatients((prev) => [newPt, ...prev]);
          showToast(`Patient registered successfully with UHID ${newPt.uhid}`);
          setBookPrefill({ initialPatientId: newPt.id, initialDoctorId: selectedDoctorId });
          setIsBookOpen(true);
        }}
      />

      {/* Book Appointment Modal */}
      {isBookOpen && (
        <BookAppointmentModal
          onClose={() => setIsBookOpen(false)}
          patients={patients}
          doctors={doctors}
          departments={departments}
          initialDate={bookPrefill.initialDate}
          initialSlot={bookPrefill.initialSlot}
          initialDoctorId={bookPrefill.initialDoctorId}
          initialPatientId={bookPrefill.initialPatientId}
          existingAppointments={appointments}
          todayStr={todayStr}
          onBookSuccess={(newAppt) => {
            setAppointments((prev) => [...prev, newAppt]);
            const pt = getPatient(newAppt.patient_id);
            showToast(
              `Appointment scheduled for ${pt?.full_name || "Patient"} at ${newAppt.slot} (Token #${
                newAppt.token_number
              })`
            );
          }}
        />
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <RescheduleModal
          isOpen={Boolean(rescheduleTarget)}
          onClose={() => setRescheduleTarget(null)}
          appointment={rescheduleTarget}
          patient={getPatient(rescheduleTarget.patient_id)}
          doctor={getDoctor(rescheduleTarget.doctor_id)}
          existingAppointments={appointments}
          todayStr={todayStr}
          onRescheduleSuccess={(oldId, updated) => {
            setAppointments((prev) =>
              prev.map((a) => (String(a.id) === String(oldId) ? { ...a, ...updated } : a))
            );
            showToast(`Appointment rescheduled to ${updated.date} at ${updated.slot}`);
          }}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast-notification ${toast.err ? "is-err" : ""}`}>
          {toast.text}
        </div>
      )}
    </div>
  );
}
