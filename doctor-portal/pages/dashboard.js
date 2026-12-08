import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import AppointmentTable from "../components/AppointmentTable";
import DoctorAvailability from "../components/DoctorAvailability";
import DepartmentLoad from "../components/DepartmentLoad";
import { stats, appointments, doctorAvailability, departmentLoad, currentDoctor } from "../data/mockData";

export default function Dashboard() {
  // Show only this doctor's own queue on their dashboard
  const myQueue = appointments.filter((a) => a.doctor === currentDoctor.name);

  return (
    <Layout title="Doctor Dashboard" subtitle="Welcome back, here's today's overview">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: my queue */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-ink">My Queue Today</h2>
              <span className="text-xs text-ink-faint">{myQueue.length} patients</span>
            </div>
            <AppointmentTable appointments={myQueue} />
          </div>

          <DepartmentLoad departments={departmentLoad} />
        </div>

        {/* Right: doctor availability */}
        <div className="space-y-6">
          <DoctorAvailability doctors={doctorAvailability} />
        </div>
      </div>
    </Layout>
  );
}
