"use client";

import { motion, AnimatePresence, Variants } from "framer-motion";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

const variants: Variants = {
  hidden: { 
    opacity: 0, 
  },
  enter: { 
    opacity: 1, 
    transition: { 
      duration: 0.6, 
      ease: "easeOut",
      delay: 0.1 
    }
  },
  exit: { 
    opacity: 0, 
    transition: { 
      duration: 0 
    }
  },
};

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        variants={variants}
        initial="hidden"
        animate="enter"
        exit="exit"
        className="w-full h-full will-change-opacity"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}