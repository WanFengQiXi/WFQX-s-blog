"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GlowCard } from "@/components/GlowCard";
import TimeWeatherCard from "@/components/TimeWeatherCard";
import { Github, Tv, MessageSquareQuote, Calendar } from "lucide-react";
import { API_ROUTES } from "@/lib/config";
import Link from 'next/link';

interface Thought {
  id: number;
  content: string;
  created_at: string;
}

interface Profile {
  name: string;
  avatar: string;
  bio: string;
  bilibili: string;
  github: string;
}

export default function ThoughtsPage() {
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [thoughtsRes, profileRes] = await Promise.all([
          fetch(API_ROUTES.THOUGHTS),
          fetch(API_ROUTES.PROFILE)
        ]);

        if (thoughtsRes.ok) {
          const data = await thoughtsRes.json();
          setThoughts(data.sort((a: Thought, b: Thought) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          ));
        }
        
        if (profileRes.ok) {
          setProfile(await profileRes.json());
        }
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return isNaN(date.getTime()) 
      ? dateStr 
      : date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  return (
    <div className="relative w-full font-sans min-h-screen pt-24 pb-20 px-4 md:px-8">
      
      <div className="fixed top-0 left-0 w-full h-[40vh] bg-gradient-to-b from-sky-900/10 to-transparent pointer-events-none z-0" />

      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        <div className="lg:col-span-3">
          <div className="mb-8 flex items-center gap-3">
            <div className="p-3">
                <MessageSquareQuote className="text-purple-500" size={24} />
            </div>
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">碎碎念</h1>
                <p className="text-gray-700 dark:text-gray-400 text-sm">分享一些有趣的东西...</p>
            </div>
          </div>

          {loading ? (
             <div className="text-center py-20 text-gray-400">加载中...</div>
          ) : thoughts.length === 0 ? (
             <div className="text-center py-20 text-gray-400">博主很懒，还没有碎碎念</div>
          ) : (
            <div className="relative pl-4 md:pl-8 space-y-8">
              <div className="absolute left-[21px] md:left-[37px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-sky-200 via-gray-200 to-transparent dark:from-sky-800 dark:via-gray-700" />

              {thoughts.map((thought, index) => (
                <motion.div 
                  key={thought.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative flex gap-6 md:gap-8 group"
                >
                  <div className="relative z-10 mt-1.5 flex-shrink-0">
                    <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-sky-500 ring-4 ring-white dark:ring-gray-800 shadow-sm group-hover:scale-125 transition-transform duration-300"></div>
                  </div>

                  <div className="flex-1">
                    <GlowCard>
                      <div className="p-6 relative bg-white/40 dark:bg-gray-800/60 rounded-2xl border border-white/50 dark:border-gray-700 transition-colors">
                        <div className="absolute top-6 -left-2 w-4 h-4 bg-white/40 dark:bg-gray-800/60 transform rotate-45 border-l border-b border-white/50 dark:border-gray-700 hidden md:block"></div>
                        
                        <div className="flex items-center gap-2 text-xs font-mono text-gray-400 dark:text-gray-500 mb-3">
                            <Calendar size={14} />
                            <span>{formatDate(thought.created_at)}</span>
                        </div>

                        <div className="prose prose-slate dark:prose-invert max-w-none text-gray-700 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">
                          {thought.content}
                        </div>
                      </div>
                    </GlowCard>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-32 h-fit">
            
            <GlowCard>
              <div className="p-6 flex flex-col items-center text-center relative overflow-hidden bg-white/40 dark:bg-gray-800/60 rounded-2xl border border-white/40 dark:border-gray-700">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-sky-400/20 dark:bg-sky-600/10 blur-[50px] rounded-full pointer-events-none"></div>
                
                <div className="relative w-24 h-24 mb-4 rounded-2xl overflow-hidden border-2 border-white/20 dark:border-gray-600 shadow-lg group">
                  {profile?.avatar ? (
                    <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full bg-gray-700 flex items-center justify-center text-xs text-gray-400">Loading</div>
                  )}
                </div>

                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{profile?.name || "晚风起兮"}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 font-mono border-t border-b border-gray-100 dark:border-gray-700 py-2 w-full max-w-[200px]">
                  {profile?.bio || "Loading bio..."}
                </p>

                <div className="flex gap-4">
                  {profile?.bilibili && (
                    <a href={profile.bilibili} target="_blank" rel="noopener noreferrer" className="p-2 bg-[#ff709f]/10 dark:bg-[#ff709f]/20 text-[#ff709f] rounded-lg hover:bg-[#ff709f] hover:text-white transition-all shadow-sm"><Tv size={20} /></a>
                  )}
                  {profile?.github && (
                     <a href={profile.github} target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-sm"><Github size={20} /></a>
                  )}
                </div>
              </div>
            </GlowCard>

            <GlowCard>
               <div className="bg-white/40 dark:bg-gray-950/60 rounded-2xl border border-white/40 dark:border-gray-700 overflow-hidden">
                 <TimeWeatherCard />
               </div>
            </GlowCard>

            <GlowCard>
               <div className="p-4 bg-white/40 dark:bg-gray-800/60 rounded-2xl border border-white/40 dark:border-gray-700">
                  <Link 
                    href="/" 
                    className="block w-full py-3 rounded-xl bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-300 hover:bg-sky-500 hover:text-white text-center font-bold transition-all"
                  >
                    返回首页
                  </Link>
               </div>
            </GlowCard>
        </div>

      </div>
    </div>
  );
}