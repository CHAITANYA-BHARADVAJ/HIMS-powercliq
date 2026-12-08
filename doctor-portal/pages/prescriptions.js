import Layout from "../components/Layout";
import { Pill } from "lucide-react";

export default function Prescriptions() {
  return (
    <Layout title="Prescriptions" subtitle="All prescriptions you've written">
      <div className="bg-surface border border-border rounded-card shadow-card p-10 text-center">
        <Pill size={28} className="mx-auto text-primary mb-3" />
        <p className="text-sm text-ink-muted">
          Reuse the `patient.prescriptions` shape from mockData.js to list these across all patients.
        </p>
      </div>
    </Layout>
  );
}
