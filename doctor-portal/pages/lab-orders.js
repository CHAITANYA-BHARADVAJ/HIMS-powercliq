import Layout from "../components/Layout";
import { FlaskConical } from "lucide-react";

// This is a starter page — extend it the same way as appointments.js
// once you wire up a real /api/lab-orders endpoint.
export default function LabOrders() {
  return (
    <Layout title="Lab Orders" subtitle="Tests ordered for your patients">
      <div className="bg-surface border border-border rounded-card shadow-card p-10 text-center">
        <FlaskConical size={28} className="mx-auto text-teal mb-3" />
        <p className="text-sm text-ink-muted">
          Build this page the same way as Appointments: fetch data, map it into a table.
        </p>
      </div>
    </Layout>
  );
}
