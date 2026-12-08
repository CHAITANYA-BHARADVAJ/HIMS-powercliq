import { useRouter } from "next/router";
import Link from "next/link";
import { ArrowLeft, Activity, Heart, Thermometer, Droplets } from "lucide-react";
import Layout from "../../components/Layout";
import { patients } from "../../data/mockData";

export default function PatientDetail() {
  const router = useRouter();
  const { id } = router.query;

  const patient = patients.find((p) => p.id === id);

  if (!patient) {
    // Data hasn't loaded yet on first render, or the id doesn't exist
    return (
      <Layout title="Patient not found">
        <p className="text-sm text-ink-faint">Loading, or this patient doesn't exist.</p>
      </Layout>
    );
  }

  return (
    <Layout title={patient.name} subtitle={`${patient.age}y · ${patient.gender} · ${patient.condition}`}>
      <Link href="/patients" className="inline-flex items-center gap-1.5 text-sm text-primary mb-4 hover:underline">
        <ArrowLeft size={15} /> Back to patients
      </Link>

      {/* Vitals */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <VitalCard icon={Heart} label="Blood Pressure" value={patient.vitals.bp} />
        <VitalCard icon={Activity} label="Pulse" value={patient.vitals.pulse} />
        <VitalCard icon={Thermometer} label="Temperature" value={patient.vitals.temp} />
        <VitalCard icon={Droplets} label="SpO2" value={patient.vitals.spo2} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* History */}
        <div className="bg-surface border border-border rounded-card shadow-card p-4">
          <h3 className="text-sm font-semibold text-ink mb-3">Visit History</h3>
          <div className="space-y-3">
            {patient.history.map((h, i) => (
              <div key={i} className="pb-3 border-b border-border last:border-0 last:pb-0">
                <p className="text-xs text-ink-faint mb-1">{h.date}</p>
                <p className="text-sm text-ink">{h.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Prescriptions */}
        <div className="bg-surface border border-border rounded-card shadow-card p-4">
          <h3 className="text-sm font-semibold text-ink mb-3">Prescriptions</h3>
          <div className="space-y-3">
            {patient.prescriptions.map((rx, i) => (
              <div key={i} className="pb-3 border-b border-border last:border-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-ink">{rx.medicine}</p>
                  <span className="text-xs text-ink-faint">{rx.date}</span>
                </div>
                <p className="text-xs text-ink-muted mt-0.5">
                  {rx.dosage} · {rx.duration}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Link
          href={`/consultation?patient=${encodeURIComponent(patient.name)}`}
          className="inline-flex items-center px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark"
        >
          Start New Consultation
        </Link>
      </div>
    </Layout>
  );
}

function VitalCard({ icon: Icon, label, value }) {
  return (
    <div className="bg-surface border border-border rounded-card shadow-card p-4">
      <div className="flex items-center gap-2 text-ink-faint mb-1.5">
        <Icon size={15} />
        <span className="text-xs">{label}</span>
      </div>
      <p className="text-lg font-bold text-ink">{value}</p>
    </div>
  );
}
