import { useState } from "react";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import AppointmentTable from "../components/AppointmentTable";
import DoctorAvailability from "../components/DoctorAvailability";
import { stats, appointments, doctorAvailability } from "../data/mockData";

const FILTERS = ["All", "Waiting", "In Consult", "Completed", "Scheduled"];

export default function Appointments() {
  const [filter, setFilter] = useState("All");

  const filtered =
    filter === "All" ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <Layout title="OPD / Appointments" subtitle="Patient intake, queue management & consultation">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-3 overflow-x-auto thin-scroll">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  filter === f
                    ? "bg-primary text-white"
                    : "bg-surface border border-border text-ink-muted hover:bg-base"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <AppointmentTable appointments={filtered} />
        </div>

        <DoctorAvailability doctors={doctorAvailability} />
      </div>
    </Layout>
  );
}
