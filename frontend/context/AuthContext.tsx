"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { API_ROUTES } from "@/lib/config";

// 定义用户类型
interface User {
  id: number;
  username: string;
  email: string;
  avatar: string;
  is_admin: boolean;
  title?: string;
}

// 接口定义
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  loading: boolean; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 导出 Provider
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // 初始化检查
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        setToken(storedToken);
        try {
          const res = await fetch(API_ROUTES.AUTH_ME, {
            headers: { Authorization: `Bearer ${storedToken}` },
          });
          if (res.ok) {
            const userData = await res.json();
            setUser(userData);
          } else {
            // Token 过期或无效
            localStorage.removeItem("token");
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          console.error("Auth init error:", error);
          localStorage.removeItem("token");
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const refreshUser = async () => {
    if (!token) return;
    try {
        const res = await fetch(API_ROUTES.AUTH_ME, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
            const userData = await res.json();
            setUser(userData);
        }
    } catch (error) {
        console.error(error);
    }
  };

  const login = (newToken: string) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    fetch(API_ROUTES.AUTH_ME, {
      headers: { Authorization: `Bearer ${newToken}` },
    })
      .then((res) => res.json())
      .then((data) => setUser(data))
      .catch((err) => console.error(err));
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, refreshUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// 导出 useAuth Hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};