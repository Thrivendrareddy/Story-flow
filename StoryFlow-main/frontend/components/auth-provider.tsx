"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  fetchCurrentUser,
  getCookie,
  loginUser,
  refreshUserToken,
  registerUser,
  logoutUser,
} from "@/lib/api";
import type { User } from "@/lib/types";

type RegisterResult = {
  message: string;
  verification_required: boolean;
  debug_verify_url?: string;
};

type AuthContextValue = {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  register: (name: string, email: string, password: string) => Promise<RegisterResult>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((token: string, userData: User) => {
    setAccessToken(token);
    setUser(userData);
  }, []);

  const resetSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshSession = useCallback(async (): Promise<string | null> => {
    try {
      const refreshed = await refreshUserToken();
      const token = refreshed.access_token;
      const currentUser = await fetchCurrentUser(token);
      applySession(token, currentUser);
      return token;
    } catch {
      resetSession();
      return null;
    }
  }, [applySession, resetSession]);

  useEffect(() => {
    const bootstrap = async () => {
      // Skip refresh bootstrapping when no session cookie exists to avoid noisy 401 calls.
      const csrfCookie = getCookie("csrf_token");
      if (!csrfCookie) {
        setLoading(false);
        return;
      }

      try {
        await refreshSession();
      } catch {
        resetSession();
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, [refreshSession, resetSession]);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const response = await registerUser(name, email, password);
      resetSession();
      return response;
    },
    [resetSession],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await loginUser(email, password);
      applySession(response.access_token, response.user);
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      resetSession();
    }
  }, [resetSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      loading,
      isAuthenticated: Boolean(user && accessToken),
      register,
      login,
      logout,
      refreshSession,
    }),
    [accessToken, loading, login, logout, refreshSession, register, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
