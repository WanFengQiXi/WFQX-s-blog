"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";

export default function ThemeSwitch() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    if (storedTheme === "dark" || (!storedTheme && sysDark)) {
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
    <button
      onClick={toggleTheme}
      className={`relative w-16 h-8 rounded-full p-1 transition-colors duration-300 focus:outline-none shadow-inner
        ${isDark ? "bg-slate-700" : "bg-sky-200"}`}
      aria-label="Toggle Dark Mode"
    >
      <div className="absolute inset-0 flex justify-between items-center px-2 pointer-events-none">
        <Sun size={14} className="text-yellow-600" />
        <Moon size={14} className="text-yellow-300" />
      </div>

      <motion.div
        className="w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center relative z-10"
        layout
        transition={{ type: "spring", stiffness: 700, damping: 30 }}
        animate={{ x: isDark ? 32 : 0 }}
      >
        {isDark ? (
          <Moon size={14} className="text-slate-800" />
        ) : (
          <Sun size={14} className="text-yellow-500" />
        )}
      </motion.div>
    </button>
  );
}