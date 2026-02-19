"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (loading || !isClient || pathname === "/WFQX/login") return;

    if (!user) {
      router.push("/WFQX/login");
      return;
    }
    
    if (user && !user.is_admin) {
      alert("普通用户无权访问后台");
      router.push("/"); 
    }
  }, [user, loading, router, isClient, pathname]);


  if (pathname === "/WFQX/login") {
    return <div className="min-h-screen bg-[#1a1c23]">{children}</div>;
  }

  if (loading || !isClient) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#20222a] text-white">
        <div className="flex flex-col items-center gap-4">
           <div className="w-8 h-8 border-4 border-[#009688] border-t-transparent rounded-full animate-spin"></div>
           <p className="text-sm text-gray-400">正在验证管理员身份...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <AdminSidebar />
      <main className="flex-1 md:ml-64 p-8">
        {children}
      </main>
    </div>
  );
}