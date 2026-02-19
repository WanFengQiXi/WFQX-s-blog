"use client";

import { usePathname } from "next/navigation";
import PageTransition from "./PageTransition";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // 逻辑全部移交给 layout.tsx 处理

  return (
    <div className="relative w-full min-h-screen">      

      {/* 内容容器 */}
      <div className="relative z-10 w-full">
        <PageTransition>
          {children}
        </PageTransition>
      </div>
    </div>
  );
}