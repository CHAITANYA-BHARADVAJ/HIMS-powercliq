import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setAuthToken, setUnauthorizedHandler } from "../services/api";
import { ROLES } from "../types";

const SESSION_KEY = "pct_hims_jwt_session_v2";

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.token && parsed?.user) {
        setAuthToken(parsed.token);
        return parsed;
      }
    }
  } catch {
    /* ignore */
  }
  return null;
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const logout = useCallback(() => {
    setAuthToken(null);
    setSession(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    if (session?.token) {
      setAuthToken(session.token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      setAuthToken(null);
      localStorage.removeItem(SESSION_KEY);
    }
  }, [session]);

  // Verify existing JWT on startup via GET /api/auth/me
  useEffect(() => {
    if (!session?.token) return;
    let active = true;
    api.getMe().catch((err) => {
      if (active && err.status === 401) {
        logout();
      }
    });
    return () => {
      active = false;
    };
  }, [session?.token, logout]);

  /**
   * Staff Login via POST /api/auth/login
   */
  async function loginStaff({ identifier, password, expectedRole }) {
    const res = await api.loginStaff({ identifier, password });
    const { token, user } = res || {};
    if (!token || !user) {
      throw new Error("Invalid login response from server.");
    }
    if (expectedRole && user.role !== expectedRole) {
      throw new Error(
        `Access denied: This account is "${user.role}", not "${expectedRole}".`
      );
    }
    setAuthToken(token);
    const nextSession = { token, user, loggedInAt: new Date().toISOString() };
    setSession(nextSession);
    return nextSession;
  }

  /**
   * Patient Login via POST /api/auth/patient-login
   * identifier: UHID ('HIMS-...') or >=10-digit phone
   * verification: DOB ('YYYY-MM-DD') or >=10-digit phone
   */
  async function loginPatient({ identifier, verification }) {
    const res = await api.loginPatient({ identifier, verification });
    const { token, user } = res || {};
    if (!token || !user) {
      throw new Error("Invalid login response from server.");
    }
    const normalizedUser = {
      ...user,
      id: user.patient_id || user.id,
      patient_id: user.patient_id || user.id,
      role: ROLES.PATIENT,
    };
    setAuthToken(token);
    const nextSession = {
      token,
      user: normalizedUser,
      loggedInAt: new Date().toISOString(),
    };
    setSession(nextSession);
    return nextSession;
  }

  function updatePatientSession(updatedPatient) {
    if (session?.user?.role === ROLES.PATIENT) {
      setSession((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          ...updatedPatient,
          patient_id: updatedPatient.id || prev.user.patient_id,
        },
      }));
    }
  }

  const value = {
    session,
    token: session?.token || null,
    user: session?.user || null,
    role: session?.user?.role || null,
    isAuthenticated: Boolean(session?.token && session?.user),
    loginStaff,
    loginPatient,
    updatePatientSession,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
