import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { clearSession, getStoredUser, loginUser, registerUser, storeSession } from "../api/communityApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const login = useCallback(async (credentials) => {
    const session = await loginUser(credentials);
    storeSession(session);
    setUser(session.user);
  }, []);

  const register = useCallback(async (details) => {
    const session = await registerUser(details);
    storeSession(session);
    setUser(session.user);
  }, []);

  const logout = useCallback(() => { clearSession(); setUser(null); }, []);

  const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
