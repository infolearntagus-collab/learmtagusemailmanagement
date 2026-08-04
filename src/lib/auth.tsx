import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type AdminUser = {
  name: string;
  email: string;
  role: "Admin";
  initials: string;
};

const STORAGE_KEY = "aiea.auth.user";

// Mock credentials — admin only. No backend.
const ADMIN_EMAIL = "admin@aiemail.com";
const ADMIN_PASSWORD = "admin123";

const ADMIN_USER: AdminUser = {
  name: "Admin",
  email: ADMIN_EMAIL,
  role: "Admin",
  initials: "AD",
};

type AuthContextValue = {
  user: AdminUser | null;
  isAuthenticated: boolean;
  ready: boolean;
  login: (email: string, password: string, remember: boolean) => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readStored(): AdminUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(readStored());
    setReady(true);
  }, []);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    await delay(600);
    const normalized = email.trim().toLowerCase();
    if (normalized !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return { ok: false as const, error: "Invalid credentials. This workspace is admin-only." };
    }
    const store = remember ? window.localStorage : window.sessionStorage;
    store.setItem(STORAGE_KEY, JSON.stringify(ADMIN_USER));
    (remember ? window.sessionStorage : window.localStorage).removeItem(STORAGE_KEY);
    setUser(ADMIN_USER);
    return { ok: true as const };
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    await delay(600);
    if (!email.trim()) return { ok: false as const, error: "Enter your email address." };
    return { ok: true as const };
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: !!user, ready, login, requestPasswordReset, logout }),
    [user, ready, login, requestPasswordReset, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export const DEMO_CREDENTIALS = { email: ADMIN_EMAIL, password: ADMIN_PASSWORD };
