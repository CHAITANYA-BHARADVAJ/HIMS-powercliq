import { useState } from "react";
import { useRouter } from "next/router";
import { Plus, Trash2, Save, FlaskConical } from "lucide-react";
import Layout from "../components/Layout";

export default function Consultation() {
  const router = useRouter();
  const patientName = router.query.patient || "Select a patient";

  const [notes, setNotes] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [meds, setMeds] = useState([{ name: "", dosage: "", duration: "" }]);
  const [saved, setSaved] = useState(false);

  function updateMed(index, field, value) {
    const next = [...meds];
    next[index][field] = value;
    setMeds(next);
  }

  function addMed() {
    setMeds([...meds, { name: "", dosage: "", duration: "" }]);
  }

  function removeMed(index) {
    setMeds(meds.filter((_, i) => i !== index));
  }

  // In a real app, this would be:
  //   await fetch("/api/consultations", { method: "POST", body: JSON.stringify({...}) })
  function handleSave(e) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <Layout title="Consultation" subtitle={`Patient: ${patientName}`}>
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notes + diagnosis */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface border border-border rounded-card shadow-card p-4">
            <h3 className="text-sm font-semibold text-ink mb-3">Clinical Notes</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              placeholder="Chief complaint, examination findings, observations..."
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-light focus:border-primary resize-none"
            />
          </div>

          <div className="bg-surface border border-border rounded-card shadow-card p-4">
            <h3 className="text-sm font-semibold text-ink mb-3">Diagnosis</h3>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g. Viral fever with mild dehydration"
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-light focus:border-primary"
            />
          </div>

          <div className="bg-surface border border-border rounded-card shadow-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-ink">Prescription</h3>
              <button
                type="button"
                onClick={addMed}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <Plus size={14} /> Add medicine
              </button>
            </div>
            <div className="space-y-3">
              {meds.map((m, i) => (
                <div key={i} className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_auto] gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Medicine name"
                    value={m.name}
                    onChange={(e) => updateMed(i, "name", e.target.value)}
                    className="border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-light focus:border-primary"
                  />
                  <input
                    type="text"
                    placeholder="Dosage (e.g. 1-0-1)"
                    value={m.dosage}
                    onChange={(e) => updateMed(i, "dosage", e.target.value)}
                    className="border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-light focus:border-primary"
                  />
                  <input
                    type="text"
                    placeholder="Duration"
                    value={m.duration}
                    onChange={(e) => updateMed(i, "duration", e.target.value)}
                    className="border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-light focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => removeMed(i)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg text-ink-faint hover:bg-red-light hover:text-red"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side actions */}
        <div className="space-y-4">
          <div className="bg-surface border border-border rounded-card shadow-card p-4">
            <h3 className="text-sm font-semibold text-ink mb-3">Actions</h3>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark mb-2"
            >
              <Save size={15} /> Save Consultation
            </button>
            <button
              type="button"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-light text-teal text-sm font-medium hover:opacity-90"
            >
              <FlaskConical size={15} /> Order Lab Test
            </button>
            {saved && (
              <p className="text-xs text-green mt-3 text-center">Consultation saved successfully.</p>
            )}
          </div>
        </div>
      </form>
    </Layout>
  );
}
