"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function Background() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const { scrollYProgress } = useScroll();
  
  const dynamicBlur = useTransform(scrollYProgress, [0, 0.3], ["blur(0px)", "blur(20px)"]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div 
        className="fixed inset-0 w-full h-full bg-cover bg-center bg-no-repeat z-0 bg-[url('/background.png')]"
        style={{ filter: isHome ? "blur(0px)" : "blur(20px)" }} 
      />
    );
  }

  return (
    <>
      {/* 动态背景层 */}
      <motion.div 
        style={{ filter: isHome ? dynamicBlur : "blur(20px)" }} 
        className="fixed inset-0 w-full h-full bg-cover bg-center bg-no-repeat z-0
                   bg-[url('/background.png')] dark:bg-[url('/backgroundnight.png')]" 
      />
      
      <div className="fixed inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/60 dark:to-black/80 z-0 pointer-events-none transition-colors duration-700" />
    </>
  );
}