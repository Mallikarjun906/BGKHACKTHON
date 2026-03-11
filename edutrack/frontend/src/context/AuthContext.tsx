import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "@/lib/api";

interface AuthUser { _id: string; name: string; email: string; studentId?: string; avatar?: string; company?: string; }
interface AuthCtx { user: AuthUser | null; role: string | null; isLoading: boolean; login: (email: string, password: string, role?: string) => Promise<void>; register: (data: any) => Promise<void>; logout: () => void; updateUser: (u: Partial<AuthUser>) => void; }

const AuthContext = createContext<AuthCtx>({} as AuthCtx);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("edutrack_token");
    const savedUser = localStorage.getItem("edutrack_user");
    const savedRole = localStorage.getItem("edutrack_role");
    if (token && savedUser && savedRole) {
      try { setUser(JSON.parse(savedUser)); setRole(savedRole); } catch {}
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string, loginRole?: string) => {
    const res: any = await authAPI.login({ email, password, role: loginRole });
    localStorage.setItem("edutrack_token", res.token);
    localStorage.setItem("edutrack_user", JSON.stringify(res.user));
    localStorage.setItem("edutrack_role", res.role);
    setUser(res.user); setRole(res.role);
  }, []);

  const register = useCallback(async (data: any) => {
    const res: any = await authAPI.register(data);
    localStorage.setItem("edutrack_token", res.token);
    localStorage.setItem("edutrack_user", JSON.stringify(res.user));
    localStorage.setItem("edutrack_role", res.role);
    setUser(res.user); setRole(res.role);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("edutrack_token");
    localStorage.removeItem("edutrack_user");
    localStorage.removeItem("edutrack_role");
    setUser(null); setRole(null);
  }, []);

  const updateUser = useCallback((u: Partial<AuthUser>) => {
    setUser(prev => { if (!prev) return prev; const updated = { ...prev, ...u }; localStorage.setItem("edutrack_user", JSON.stringify(updated)); return updated; });
  }, []);

  return <AuthContext.Provider value={{ user, role, isLoading, login, register, logout, updateUser }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
