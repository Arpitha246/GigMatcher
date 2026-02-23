import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { UserRole, LanguageCode, User } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  language: LanguageCode;
  isAuthenticated: boolean;
  isOnline: boolean;
  login: (phone: string, role: UserRole) => void;
  register: (user: User) => void;
  logout: () => void;
  setLanguage: (lang: LanguageCode) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("gm_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [language, setLang] = useState<LanguageCode>(() => {
    return (localStorage.getItem("gm_lang") as LanguageCode) || "en";
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const login = (phone: string, role: UserRole) => {
    const u: User = { phone, role, language };
    setUser(u);
    localStorage.setItem("gm_user", JSON.stringify(u));
  };

  const register = (u: User) => {
    setUser(u);
    localStorage.setItem("gm_user", JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("gm_user");
  };

  const setLanguage = (lang: LanguageCode) => {
    setLang(lang);
    localStorage.setItem("gm_lang", lang);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        language,
        isAuthenticated: !!user,
        isOnline,
        login,
        register,
        logout,
        setLanguage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
