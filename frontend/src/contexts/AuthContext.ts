import { createContext } from "react";

export interface AuthSession {
  id: string;
  username: string;
  email: string;
  accessToken: string;
  refreshToken: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  session: AuthSession | null;
  login: (session: AuthSession) => void;
  logout: () => void;
  updateSession: (data: Pick<AuthSession, "username" | "email">) => void;
}

export const SESSION_KEY = "taskcat-session";
export const AuthContext = createContext<AuthContextType | undefined>(undefined);
