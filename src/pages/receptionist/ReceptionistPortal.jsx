import ReceptionistDashboard from "../../ReceptionistDashboard";
import { useAuth } from "../../context/AuthContext";

export function ReceptionistPortal({ navigate }) {
  const { user, logout } = useAuth();
  return (
    <ReceptionistDashboard
      userName={user?.full_name}
      onLogout={() => {
        logout();
        navigate("/staff-login");
      }}
    />
  );
}
