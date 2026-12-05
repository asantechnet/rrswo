import { useCallback, useState } from "react";
import {
  getApiError,
  getCurrentAdministrator,
  signIn,
  signOut,
} from "./authApi";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [administrator, setAdministrator] = useState(null);
  const [sessionStatus, setSessionStatus] = useState("unknown");

  const refreshAdministrator = useCallback(async () => {
    try {
      const currentAdministrator = await getCurrentAdministrator();
      setAdministrator(currentAdministrator);
      setSessionStatus("authenticated");
      return currentAdministrator;
    } catch {
      setAdministrator(null);
      setSessionStatus("guest");
      return null;
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const currentAdministrator = await signIn(credentials);
    setAdministrator(currentAdministrator);
    setSessionStatus("authenticated");
    return currentAdministrator;
  }, []);

  const logout = useCallback(async () => {
    await signOut();
    setAdministrator(null);
    setSessionStatus("guest");
  }, []);

  const updateAdministrator = useCallback((nextAdministrator) => {
    setAdministrator(nextAdministrator);
    setSessionStatus("authenticated");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        administrator,
        getApiError,
        isAuthenticated: Boolean(administrator),
        login,
        logout,
        refreshAdministrator,
        sessionStatus,
        updateAdministrator,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
