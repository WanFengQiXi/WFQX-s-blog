"use client";

import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#020617] flex flex-col items-center justify-center text-white select-none">
      

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1e293b] via-[#0f172a] to-[#020617] z-0" />
      
      <div className="absolute top-10 left-10 w-1 h-1 bg-white rounded-full opacity-70 animate-pulse" />
      <div className="absolute top-1/4 right-1/4 w-0.5 h-0.5 bg-white rounded-full opacity-50" />
      <div className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-white rounded-full opacity-60 animate-bounce" />
      <div className="absolute top-1/2 right-10 w-0.5 h-0.5 bg-white rounded-full opacity-40" />
      <div className="absolute bottom-10 left-20 w-1 h-1 bg-white rounded-full opacity-80 animate-pulse" />
      <div className="absolute top-20 right-1/3 w-0.5 h-0.5 bg-blue-200 rounded-full opacity-60" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-50px] right-[10%] w-[150px] h-[1px] bg-gradient-to-r from-transparent via-white to-transparent opacity-0 animate-shooting-star" style={{ animationDelay: '0s' }} />
        <div className="absolute top-[-50px] right-[30%] w-[100px] h-[1px] bg-gradient-to-r from-transparent via-blue-200 to-transparent opacity-0 animate-shooting-star" style={{ animationDelay: '3s' }} />
        <div className="absolute top-[-50px] right-[60%] w-[180px] h-[1px] bg-gradient-to-r from-transparent via-purple-200 to-transparent opacity-0 animate-shooting-star" style={{ animationDelay: '7s' }} />
      </div>

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/10 rounded-full blur-[100px] z-0" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-purple-600/10 rounded-full blur-[120px] z-0" />


      <div className="relative z-10 flex flex-col items-center text-center px-4">
        
        <h2 className="text-xl md:text-2xl font-medium text-blue-200/80 tracking-[0.2em] mb-8 uppercase font-mono">
          Error 404
        </h2>

        <div className="flex items-center justify-center gap-4 md:gap-8 font-bold text-white relative">
          
          <span className="text-[120px] md:text-[200px] leading-none text-transparent bg-clip-text bg-gradient-to-b from-white to-white/5 drop-shadow-2xl font-sans relative">
            4
            <span className="absolute inset-0 bg-white/10 blur-xl -z-10 rounded-full opacity-20"></span>
          </span>
          
          <div className="relative w-[130px] h-[130px] md:w-[200px] md:h-[200px] animate-float group cursor-pointer">
             <Image 
                src="/ball.png" 
                alt="Earth"
                fill
                className="object-cover rounded-full shadow-[0_0_60px_rgba(59,130,246,0.6)] transition-shadow duration-500 group-hover:shadow-[0_0_90px_rgba(59,130,246,0.9)]"
                priority
             />
             <div className="absolute inset-0 rounded-full ring-1 ring-blue-400/30 shadow-[inset_0_0_40px_rgba(0,0,0,0.6)] pointer-events-none" />
             <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-transparent to-white/20 pointer-events-none" />
          </div>

          <span className="text-[120px] md:text-[200px] leading-none text-transparent bg-clip-text bg-gradient-to-b from-white to-white/5 drop-shadow-2xl font-sans relative">
            4
             <span className="absolute inset-0 bg-white/10 blur-xl -z-10 rounded-full opacity-20"></span>
          </span>
        </div>

        <div className="mt-10 mb-14 space-y-4">
          <h3 className="text-3xl md:text-4xl font-bold text-white tracking-wide">
            Lost in Space
          </h3>
          <p className="text-blue-200/60 text-base md:text-lg max-w-md mx-auto leading-relaxed font-light">
            你寻找的坐标偏离了航线<br />
            这颗星球上似乎没有生命的迹象
          </p>
        </div>

        <Link 
          href="/"
          className="group relative inline-flex items-center justify-center px-10 py-4 bg-white text-[#0f172a] font-bold text-lg rounded-full overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] active:scale-95"
        >
          <span className="relative z-10 flex items-center gap-2">
            🚀 返回首页
          </span>
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-blue-100/50 to-transparent skew-x-12" />
        </Link>

      </div>

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        @keyframes shooting-star {
          0% {
            transform: translateX(0) translateY(0) rotate(-45deg);
            opacity: 1;
          }
          100% {
            transform: translateX(-500px) translateY(500px) rotate(-45deg);
            opacity: 0;
          }
        }
        .animate-shooting-star {
          animation: shooting-star 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}