/**
 * AuthProvider — session + NBM role / state profile for portal routes.
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { NbmRole } from "@/lib/roles";
import { getStateName } from "@/data/indianStates";
import { mysqlFetchSession, mysqlLogout } from "@/lib/portal-client";

export type StateUserProfile = {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  mobile: string | null;
  state_code: string | null;
  role: NbmRole;
  is_active: boolean;
};

export type PortalUser = {
  id: string;
  email?: string;
};

export type AuthState = {
  user: PortalUser | null;
  profile: StateUserProfile | null;
  role: NbmRole | null;
  stateName: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PortalUser | null>(null);
  const [profile, setProfile] = useState<StateUserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    try {
      const data = await mysqlFetchSession();
      setUser(data.user);
      setProfile(data.profile);
    } catch (err) {
      console.error("[Auth] MySQL session error:", err);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSession();

    const onAuthChange = () => void loadSession();
    window.addEventListener("nbm-auth-changed", onAuthChange);
    return () => window.removeEventListener("nbm-auth-changed", onAuthChange);
  }, [loadSession]);

  const signOut = useCallback(async () => {
    try {
      await mysqlLogout();
    } finally {
      setUser(null);
      setProfile(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadSession();
  }, [loadSession]);

  const role = (profile?.role as NbmRole) ?? null;
  const stateName = profile?.state_code ? getStateName(profile.state_code) : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        stateName,
        loading,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

/** Call after successful login so AuthProvider picks up the new session. */
export function notifyMysqlLogin(): void {
  window.dispatchEvent(new Event("nbm-auth-changed"));
}
