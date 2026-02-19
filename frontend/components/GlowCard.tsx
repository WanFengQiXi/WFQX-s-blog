"use client";

import { GlowingEffect } from "@/components/ui/glowing-effect";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlowCardProps {
  children: ReactNode;
  className?: string;
}

export const GlowCard = ({ children, className }: GlowCardProps) => {
  return (

    <div className={cn("relative h-full rounded-2xl", className)}>
      
      <GlowingEffect
        spread={40}
        glow={true}
        disabled={false}
        proximity={64}
        inactiveZone={0.01}
        borderWidth={3}
      />
      
      <div className="relative z-10 h-full w-full rounded-2xl border border-white/10 bg-white/20 backdrop-blur-xl transition-all duration-300 hover:bg-white/40">
        {children}
      </div>
    </div>
  );
};