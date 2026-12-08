import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthUser } from "@airbus-workplace/shared";
import * as api from "../api/client";

interface AuthState {
  loading: boolean;
  user: AuthUser | null;
  csrfToken: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await api.fetchSession();
        if (cancelled) return;
        if (session.authenticated && session.user) {
          setUser(session.user);
          setCsrfToken(session.csrfToken ?? null);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setCsrfToken(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const result = await api.login(username, password);
    setUser(result.user);
    setCsrfToken(result.csrfToken);
  }, []);

  const logout = useCallback(async () => {
    await api.logout(csrfToken ?? undefined);
    setUser(null);
    setCsrfToken(null);
  }, [csrfToken]);

  const value = useMemo(
    () => ({ loading, user, csrfToken, login, logout }),
    [loading, user, csrfToken, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
