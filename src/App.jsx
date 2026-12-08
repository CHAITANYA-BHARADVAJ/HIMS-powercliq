import { useEffect, useState } from "react";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { AdminPortal } from "./pages/admin/AdminPortal";
import { DoctorPortal } from "./pages/doctor/DoctorPortal";
import { FrontPage } from "./pages/FrontPage";
import { PatientPortal } from "./pages/patient/PatientPortal";
import { PaymentLinkPage } from "./pages/PaymentLinkPage";
import { ReceptionistPortal } from "./pages/receptionist/ReceptionistPortal";
import { StaffLoginPage } from "./pages/StaffLoginPage";
import { ROLES } from "./types";

function AppRouter() {
  const [path, setPath] = useState(() => window.location.pathname || "/");

  useEffect(() => {
    function handlePopState() {
      setPath(window.location.pathname || "/");
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigate(nextPath) {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (path === "/" || path === "/home") {
    return <FrontPage navigate={navigate} />;
  }

  if (path === "/staff-login" || path === "/login") {
    return <StaffLoginPage navigate={navigate} />;
  }

  if (path.startsWith("/pay/")) {
    const invoiceId = path.slice("/pay/".length).split("/")[0];
    return <PaymentLinkPage invoiceId={invoiceId} navigate={navigate} />;
  }

  if (path.startsWith("/patient")) {
    return (
      <ProtectedRoute allowedRoles={[ROLES.PATIENT]} navigate={navigate}>
        <PatientPortal navigate={navigate} />
      </ProtectedRoute>
    );
  }

  if (path.startsWith("/doctor")) {
    return (
      <ProtectedRoute allowedRoles={[ROLES.DOCTOR]} navigate={navigate}>
        <DoctorPortal navigate={navigate} />
      </ProtectedRoute>
    );
  }

  if (path.startsWith("/receptionist")) {
    return (
      <ProtectedRoute allowedRoles={[ROLES.RECEPTIONIST]} navigate={navigate}>
        <ReceptionistPortal navigate={navigate} />
      </ProtectedRoute>
    );
  }

  if (path.startsWith("/admin")) {
    return (
      <ProtectedRoute allowedRoles={[ROLES.ADMIN]} navigate={navigate}>
        <AdminPortal navigate={navigate} />
      </ProtectedRoute>
    );
  }

  return <FrontPage navigate={navigate} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
