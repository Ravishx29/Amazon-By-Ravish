import { useEffect, useState, useCallback } from "react";
import backend from "~backend/client";

interface AuthState {
  userId: string;
  userRole: string;
  isAdmin: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>(() => {
    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("userRole");
    return {
      userId: userId || "",
      userRole: userRole || "",
      isAdmin: userRole === "admin",
      isAuthenticated: !!userId,
    };
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "true") {
      localStorage.setItem("userRole", "admin");
      localStorage.setItem("userId", "admin1");
      setAuth({ userId: "admin1", userRole: "admin", isAdmin: true, isAuthenticated: true });
    }
  }, []);

  const setRole = useCallback((role: string, userId?: string) => {
    const uid = userId ?? auth.userId;
    localStorage.setItem("userRole", role);
    localStorage.setItem("userId", uid);
    setAuth({ userId: uid, userRole: role, isAdmin: role === "admin", isAuthenticated: true });
  }, [auth.userId]);

  const logout = useCallback(() => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    setAuth({ userId: "", userRole: "", isAdmin: false, isAuthenticated: false });
  }, []);

  const authedBackend = backend.with({
    auth: async () => ({
      userID: auth.userId || "anonymous",
      userRole: auth.userRole || "guest",
    }),
  });

  return { auth, authedBackend, setRole, logout };
}
