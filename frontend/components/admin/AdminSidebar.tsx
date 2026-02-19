"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, MessageSquareQuote, UserCircle, Home, MessageSquare, Link as LinkIcon, Shield, Users } from "lucide-react"; 
import { cn } from "@/lib/utils";

const menuItems = [
  { name: "概览", href: "/WFQX", icon: Home }, 
  { name: "博客管理", href: "/WFQX/posts", icon: LayoutDashboard },
  { name: "碎碎念管理", href: "/WFQX/thoughts", icon: MessageSquareQuote },
  { name: "留言管理", href: "/WFQX/comments", icon: MessageSquare },
  { name: "游客管理", href: "/WFQX/user", icon: Users },
  { name: "友链管理", href: "/WFQX/friends", icon: LinkIcon },
  { name: "账号安全", href: "/WFQX/security", icon: Shield },
  { name: "小名片管理", href: "/WFQX/profile", icon: UserCircle },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 h-screen bg-[#20222a] text-gray-300 flex flex-col fixed left-0 top-0 z-50">
      <div className="h-16 flex items-center justify-center border-b border-gray-700 bg-[#181a1f]">
        <h1 className="text-xl font-bold text-white tracking-wider">后台面板</h1>
      </div>


      <nav className="flex-1 py-6 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = item.href === "/WFQX" 
            ? pathname === "/WFQX"
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 group",
                isActive 
                  ? "bg-[#009688] text-white shadow-md"
                  : "hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={18} />
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-all"
        >
          <span className="text-sm">← 返回博客前台</span>
        </Link>
      </div>
    </div>
  );
}