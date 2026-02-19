"use client";

import { Github, FileText, Heart } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-8 mt-20 border-t border-gray-100/10 bg-[#1a1c23]/50 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500 font-mono">
        
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
          <span>© {currentYear} 晚风起兮</span>
          <span className="hidden md:inline">·</span>
          <span className="flex items-center gap-1">
            Powered by 
            <a 
                href="https://nextjs.org/" 
                target="_blank" 
                rel="noreferrer"
                className="hover:text-sky-400 transition-colors"
            >
                Next.js
            </a> 
            & 
            <a 
                href="https://fastapi.tiangolo.com/" 
                target="_blank" 
                rel="noreferrer" 
                className="hover:text-green-400 transition-colors"
            >
                FastAPI
            </a>
          </span>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-6">
          
          <a 
            href="https://github.com/WanFengQiXi"
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-white transition-colors group"
          >
            <Github size={14} className="group-hover:scale-110 transition-transform"/>
            <span>Open Source</span>
          </a>

          <a 
            href="https://beian.miit.gov.cn/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <FileText size={14} />
            <span>苏ICP备xxxxxxxxxx号-1</span> {/*换成你的备案号 */}
          </a>
          
          {/* 公安备案号*/}
          {/* <a href="..." target="_blank" className="flex items-center gap-1 hover:text-white transition-colors">
             <Shield size={14} />
             <span>公网安备 xxxxxxx号</span>
          </a> 
          */}

        </div>
      </div>
    </footer>
  );
}