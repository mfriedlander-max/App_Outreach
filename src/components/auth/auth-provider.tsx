"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { User } from "@/types/database";
import { MOCK_USER } from "@/lib/mock-data/seed-data";

interface AuthContextValue {
  user: User | null;
  isDemo: boolean;
  isLoading: boolean;
  updateUser: (data: Partial<User>) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isDemo: true,
  isLoading: true,
  updateUser: () => {},
  signOut: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch("/api/user/profile");
        const data = await res.json();
        if (data.success && data.data) {
          setUser(data.data);
        } else {
          setUser({ ...MOCK_USER });
        }
      } catch {
        setUser({ ...MOCK_USER });
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const updateUser = (data: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : null));
  };

  const signOut = () => {
    setUser(null);
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, isDemo: true, isLoading, updateUser, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
