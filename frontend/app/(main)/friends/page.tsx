"use client";

import { useState, useEffect } from "react";
import { GlowCard } from "@/components/GlowCard";
import { API_ROUTES } from "@/lib/config";
import { motion } from "framer-motion";
import { Link as LinkIcon, ExternalLink, Github, Tv } from "lucide-react";
import TimeWeatherCard from '@/components/TimeWeatherCard';

interface FriendLink {
  id: number;
  name: string;
  url: string;
  icon: string;
  description?: string;
}

interface Profile {
  name: string;
  avatar: string;
  bio: string;
  bilibili: string;
  github: string;
}

interface Post {
    id: number;
}

export default function FriendsPage() {
  const [links, setLinks] = useState<FriendLink[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [allPosts, setAllPosts] = useState<Post[]>([]);

  useEffect(() => {
    const fetchData = async () => {
        try {
            const friendsRes = await fetch(API_ROUTES.FRIENDS);
            if (friendsRes.ok) setLinks(await friendsRes.json());

            const profileRes = await fetch(API_ROUTES.PROFILE);
            if (profileRes.ok) setProfile(await profileRes.json());

            const postsRes = await fetch(API_ROUTES.POSTS);
            if (postsRes.ok) setAllPosts(await postsRes.json());
        } catch (error) {
            console.error("数据获取失败", error);
        }
    };
    fetchData();
  }, []);

  const getSafeUrl = (url: string) => {
    if (!url) return "#";
    if (/^https?:\/\//i.test(url)) return url;
    return `https://${url}`;
  };

  return (
    <div className="relative w-full font-sans min-h-screen pt-24 pb-20 px-4 md:px-8">
       <div className="fixed top-0 left-0 w-full h-[40vh] bg-gradient-to-b from-indigo-900/10 to-transparent pointer-events-none z-0" />

       <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          <div className="lg:col-span-3 space-y-8">
             <div className="space-y-2 mb-6">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
                    <LinkIcon className="text-indigo-500" size={32} />
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">与群星共舞</h1>
                </motion.div>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-gray-700 dark:text-gray-400 text-sm ml-1">
                    这里同样有着有趣的灵魂
                </motion.p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {links.map((link, index) => (
                   <motion.div key={link.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.05 }}>
                      <GlowCard>
                         <a href={getSafeUrl(link.url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-5 p-5 bg-white/40 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl border border-white/50 dark:border-gray-700 hover:bg-white/60 dark:hover:bg-gray-700/60 transition-all group h-full hover:-translate-y-1 hover:shadow-md">
                            <div className="flex-shrink-0 relative">
                               <div className="absolute inset-0 bg-indigo-200 dark:bg-indigo-900/30 blur-lg opacity-0 group-hover:opacity-50 transition-opacity rounded-full"></div>
                               <img src={link.icon} alt={link.name} className="w-16 h-16 rounded-full border-2 border-white dark:border-gray-600 shadow-sm object-cover relative z-10 group-hover:scale-105 transition-transform duration-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                               <div className="flex items-center gap-2 mb-1">
                                   <h3 className="text-lg font-bold text-gray-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">{link.name}</h3>
                                   <ExternalLink size={14} className="text-gray-300 group-hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-all" />
                               </div>
                               <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">{link.description || "暂无描述"}</p>
                            </div>
                         </a>
                      </GlowCard>
                   </motion.div>
                ))}
             </div>
             
             {links.length === 0 && <div className="text-center text-gray-400 py-20 bg-white/20 dark:bg-gray-800/20 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">暂无友链，快去后台添加吧！</div>}
          </div>

          <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-32 h-fit">
              <GlowCard>
                <div className="p-6 flex flex-col items-center text-center relative overflow-hidden bg-white/40 dark:bg-gray-800/60 rounded-2xl border border-white/40 dark:border-gray-700">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-400/20 dark:bg-indigo-600/10 blur-[50px] rounded-full pointer-events-none"></div>
                  <div className="relative w-24 h-24 mb-4 rounded-2xl overflow-hidden border-2 border-white/20 dark:border-gray-600 shadow-lg group">
                    {profile?.avatar ? (<img src={profile.avatar} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />) : (<div className="w-full h-full bg-gray-700 flex items-center justify-center text-xs text-gray-400">Loading</div>)}
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{profile?.name || "Loading..."}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-6 font-mono border-t border-b border-gray-100 dark:border-gray-700 py-2 w-full max-w-[200px]">{profile?.bio || "..."}</p>
                  <div className="flex gap-4">
                    {profile?.bilibili && (<a href={profile.bilibili} target="_blank" className="p-2 bg-[#ff709f]/10 dark:bg-[#ff709f]/20 text-[#ff709f] rounded-lg hover:bg-[#ff709f] hover:text-white transition-all shadow-sm"><Tv size={20} /></a>)}
                    {profile?.github && (<a href={profile.github} target="_blank" className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-sm"><Github size={20} /></a>)}
                  </div>
                </div>
              </GlowCard>
              <GlowCard>
                 <div className="bg-white/40 dark:bg-gray-950/60 rounded-2xl border border-white/40 dark:border-gray-700 overflow-hidden">
                    <TimeWeatherCard />
                 </div>
              </GlowCard>
          </div>
       </div>
    </div>
  );
}