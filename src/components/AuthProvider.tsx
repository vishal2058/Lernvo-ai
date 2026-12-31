"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";

// The login code is large, so it comes after the page is ready to use.
const login = () => Promise.all([import("firebase/auth"), import("@/lib/firebase")]).then(([auth, { firebaseAuth }]) => ({ ...auth, here: firebaseAuth() }));

type AuthState = {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stop = () => {};
    let on = true;
    login().then(
      ({ onAuthStateChanged, here }) => {
        if (!on) return;
        stop = onAuthStateChanged(here, (u) => {
          setUser(u);
          setLoading(false);
        });
      },
      () => on && setLoading(false)
    );
    return () => {
      on = false;
      stop();
    };
  }, []);

  const logout = async () => {
    const { signOut, here } = await login();
    await signOut(here);
  };

  return <AuthContext.Provider value={{ user, loading, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
