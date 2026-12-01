import { useState, type ReactNode } from "react";
import { AuthContext, SESSION_KEY, type AuthSession } from "./AuthContext";

function readStoredSession(): AuthSession | null {
  const storedSession = sessionStorage.getItem(SESSION_KEY);
  if (!storedSession) return null;
  try {
    const session = JSON.parse(storedSession) as AuthSession;
    return session.accessToken && session.id ? session : null;
  } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(readStoredSession);
  function login(newSession: AuthSession) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(newSession)); setSession(newSession); }
  function logout() { sessionStorage.removeItem(SESSION_KEY); setSession(null); }
  function updateSession(data: Pick<AuthSession, "username" | "email">) {
    setSession(current => {
      if (!current) return null;
      const updated = { ...current, ...data };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated));
      return updated;
    });
  }
  return <AuthContext.Provider value={{ isAuthenticated: Boolean(session), session, login, logout, updateSession }}>{children}</AuthContext.Provider>;
}
