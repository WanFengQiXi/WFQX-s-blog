"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react"; 

export default function Navbar() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme === "dark") {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const newStatus = !isDark;
    setIsDark(newStatus);
    
    if (newStatus) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <motion.nav 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, delay: 0.5 }}
      className="fixed top-0 left-0 w-full z-50 flex justify-center pt-8 pointer-events-auto"
    >
      <div className="flex gap-1 p-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 shadow-lg items-center">
        
        <Link 
          href="/"
          className="px-6 py-2 rounded-full text-sm font-bold text-white/90 hover:bg-white/20 transition-all duration-300 hover:scale-105"
        >
          博客
        </Link>

        <Link 
          href="/thoughts"
          className="px-6 py-2 rounded-full text-sm font-bold text-white/90 hover:bg-white/20 transition-all duration-300 hover:scale-105"
        >
          碎碎念
        </Link>

        <Link 
          href="/guestbook"
          className="px-6 py-2 rounded-full text-sm font-bold text-white/90 hover:bg-white/20 transition-all duration-300 hover:scale-105"
        >
          留言板
        </Link>

        <Link 
          href="/friends"
          className="px-6 py-2 rounded-full text-sm font-bold text-white/90 hover:bg-white/20 transition-all duration-300 hover:scale-105"
        >
          友链
        </Link>

        <div className="w-px h-6 bg-white/20 mx-1"></div> 
        
        <button
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full text-white/90 hover:bg-white/20 hover:scale-110 transition-all duration-300"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <Moon size={18} /> : <Sun size={18} />}
        </button>

      </div>
    </motion.nav>
  );
}