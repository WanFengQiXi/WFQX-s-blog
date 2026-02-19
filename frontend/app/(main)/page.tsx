"use client";

import { motion, useScroll, useTransform, animate } from 'framer-motion';
import { useEffect, useState, useMemo } from 'react';
import Typewriter from '../../components/Typewriter';
import { GlowCard } from '@/components/GlowCard'; 
import { Github, Tv, Heart, ExternalLink } from "lucide-react"; 
import { API_ROUTES } from '@/lib/config';
import Link from 'next/link';
import TimeWeatherCard from '@/components/TimeWeatherCard';


interface Post {
  id: number;
  title: string;
  content: string;
  tags: string;
  likes: number; 
  created_at: string;
}

interface Profile {
  name: string;
  avatar: string;
  bio: string;
  bilibili: string;
  github: string;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [profile, setProfile] = useState<Profile | null>(null);
  
  const { scrollYProgress } = useScroll(); 
  
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]); 
  const listOpacity = useTransform(scrollYProgress, [0.1, 0.4], [0, 1]); 
  const listY = useTransform(scrollYProgress, [0.1, 0.4], [50, 0]);

  useEffect(() => {
    if (window.location.hash === '#blog') {
      const screenHeight = window.innerHeight;
      setTimeout(() => {
        window.scrollTo({
          top: screenHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch(API_ROUTES.POSTS);
        if (!res.ok) {
          setPosts([]); 
          return;
        }
        const data = await res.json();
        if (Array.isArray(data)) {
          const sortedData = data.sort((a: Post, b: Post) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          setPosts(sortedData);
        } else {
          setPosts([]);
        }
      } catch (error) { 
        setPosts([]); 
      }
    };

    const fetchProfile = async () => {
      try {
        const res = await fetch(API_ROUTES.PROFILE);
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
        }
      } catch (error) {
        console.error("名片获取失败:", error);
      }
    };

    fetchPosts();
    fetchProfile();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    posts.forEach(post => {
      if (post.tags) {
        post.tags.split(/\||,|，/).forEach(t => { if(t.trim()) tags.add(t.trim()); });
      }
    });
    return Array.from(tags);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (!selectedTag) return posts;
    return posts.filter(post => post.tags && (
      post.tags.split(/\||,|，/).some(t => t.trim() === selectedTag)
    ));
  }, [posts, selectedTag]);

  useEffect(() => {
    let isAnimating = false;
    const handleWheel = (e: WheelEvent) => {
      if (isAnimating) { e.preventDefault(); return; }
      const currentScroll = window.scrollY;
      const screenHeight = window.innerHeight;
      if (e.deltaY > 0 && currentScroll < 100) {
        e.preventDefault();
        isAnimating = true;
        animate(currentScroll, screenHeight, {
          duration: 1.2,
          ease: [0.22, 1, 0.36, 1], 
          onUpdate: (v) => window.scrollTo(0, v),
          onComplete: () => isAnimating = false,
        });
      }
      else if (e.deltaY < 0 && currentScroll > 10 && currentScroll < screenHeight) {
        e.preventDefault();
        isAnimating = true;
        animate(currentScroll, 0, {
          duration: 1.2,
          ease: [0.22, 1, 0.36, 1],
          onUpdate: (v) => window.scrollTo(0, v),
          onComplete: () => isAnimating = false,
        });
      }
    };
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  const formatDate = (s: string) => {
    const date = new Date(s);
    if (isNaN(date.getTime())) return s;
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  return (
    <div className="relative w-full font-sans">
      
      <motion.div style={{ opacity: heroOpacity }} className="fixed bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center z-50 pointer-events-none">
        <div className="flex flex-row gap-4 opacity-70">
          {[0, 1, 2].map((i) => (
            <motion.img key={i} src="/双下_double-down.png" alt="scroll" className="w-8 h-8 invert opacity-50"
              animate={{ y: [0, 8, 0], opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }}
            />
          ))}
        </div>
      </motion.div>

      <section className="relative h-screen w-full flex flex-col justify-center px-10 md:pl-20 z-10">
        <motion.div 
          initial={{ opacity: 0, x: -30, filter: "blur(10px)" }} 
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} 
          transition={{ duration: 1.2 }} 
          style={{ opacity: heroOpacity }} 
          className="absolute left-[8vw] top-[38vh]"
        >
          <h1 className="text-[clamp(30px,4vw,75px)] font-bold mb-6 tracking-tight drop-shadow-2xl">
            <span className="text-white">你好</span> <span className="text-[#F59E0B]">晚风起兮</span>
          </h1>
          <p className="text-[clamp(10px,1.3vw,25px)] font-light tracking-[0.3em] opacity-90 border-l-4 border-sky-400 pl-4 drop-shadow-lg">
            <span className="text-gray-200"><Typewriter text="看看今天有什么想法..." /></span>
          </p>
        </motion.div>
      </section>

      <motion.section 
        id="blog" 
        style={{ opacity: listOpacity, y: listY }} 
        className="relative min-h-screen w-full flex justify-center pt-24 pb-20 px-4 md:px-8 z-10"
      >
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          <div className="lg:col-span-3 space-y-6">
             <div className="flex items-center justify-between mb-6 px-1">
               <Link href="/posts/1" className="hover:opacity-80 transition-opacity">
                 <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3 cursor-pointer">
                   <span className="w-1 h-6 bg-sky-500 rounded-full"></span>
                   {selectedTag ? `标签: ${selectedTag}` : '最新动态'}
                   <ExternalLink size={16} className="opacity-50" />
                 </h2>
               </Link>

               {selectedTag && (
                 <button onClick={() => setSelectedTag(null)} className="text-sm px-3 py-1 bg-white/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg transition border border-transparent hover:border-gray-200 dark:hover:border-gray-500">
                   显示全部
                 </button>
               )}
             </div>
             
             {filteredPosts.length > 0 ? (
               <div className="space-y-6">
                 {filteredPosts.map((post) => (
                   <GlowCard key={post.id}>
                      <div className="flex flex-col md:flex-row min-h-[220px] bg-white/50 dark:bg-gray-800/60 transition-colors duration-300 rounded-2xl">
                          <div className="p-8 md:w-3/4 flex flex-col justify-between">
                              <div>
                                  <Link href={`/posts/${post.id}`}>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer line-clamp-1">
                                      {post.title}
                                    </h3>
                                  </Link>

                                  <div className="flex items-center gap-3 mb-4">
                                    <span className="text-gray-400 dark:text-gray-500 text-xs font-mono">{formatDate(post.created_at)}</span>
                                  </div>

                                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed line-clamp-3 mb-4">
                                    {post.content.slice(0, 100)}...
                                  </p>
                              </div>

                              <div className="flex items-end justify-between mt-auto">
                                 <div className="flex flex-wrap gap-2">
                                   {post.tags && post.tags.split(/\||,|，/).slice(0, 3).map((t, i) => t.trim() && (
                                     <span key={i} className="text-xs text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-900/30 px-2 py-1 rounded border border-sky-200 dark:border-sky-800"># {t.trim()}</span>
                                   ))}
                                 </div>

                                 <span className="flex items-center gap-1 text-xs text-pink-500 bg-pink-50 dark:bg-pink-900/20 px-2 py-1 rounded-md border border-pink-100 dark:border-pink-800 whitespace-nowrap ml-4">
                                   <Heart size={12} fill="currentColor" /> 
                                   <span className="font-bold">{post.likes}</span>
                                 </span>
                              </div>
                          </div>
                          
                          <Link href={`/posts/${post.id}`} className="md:w-1/4 h-48 md:h-auto bg-gray-200 dark:bg-gray-700 relative overflow-hidden rounded-b-2xl md:rounded-r-2xl md:rounded-bl-none cursor-pointer block">
                             <div className="absolute inset-0 bg-cover bg-center opacity-90 hover:scale-105 transition-transform duration-700"
                                  style={{backgroundImage: `url('https://picsum.photos/seed/${post.id + 5}/400/600')`}}>
                             </div>
                             <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-l from-transparent to-white/20 dark:to-black/20"></div>
                          </Link>
                      </div>
                   </GlowCard>
                 ))}
               </div>
             ) : (
               <div className="text-center py-20 bg-white/20 dark:bg-gray-800/40 backdrop-blur-xl rounded-2xl border border-white/40 dark:border-gray-700 shadow-sm">
                 <p className="text-gray-400">暂无文章</p>
               </div>
             )}
          </div>

          <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-32 h-fit">
            
            <GlowCard>
              <div className="p-6 flex flex-col items-center text-center relative overflow-hidden bg-white/40 dark:bg-gray-800/60 rounded-2xl border border-white/40 dark:border-gray-700 transition-colors duration-300">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-sky-400/20 dark:bg-sky-600/10 blur-[50px] rounded-full pointer-events-none"></div>
                
                <div className="relative w-24 h-24 mb-4 rounded-2xl overflow-hidden border-2 border-white/20 dark:border-gray-600 shadow-lg group">
                  {profile?.avatar ? (
                    <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full bg-gray-700 flex items-center justify-center text-xs text-gray-400">Loading</div>
                  )}
                </div>

                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{profile?.name || "晚风起兮"}</h3>
                
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-6 font-mono border-t border-b border-gray-100 dark:border-gray-700 py-2 w-full max-w-[200px]">
                  {profile?.bio || "Loading bio..."}
                </p>

                <div className="flex gap-4">
                  {profile?.bilibili && (
                    <a href={profile.bilibili} target="_blank" rel="noopener noreferrer" 
                       className="p-2 bg-[#ff709f]/10 dark:bg-[#ff709f]/20 text-[#ff709f] rounded-lg hover:bg-[#ff709f] hover:text-white transition-all shadow-sm">
                      <Tv size={20} />
                    </a>
                  )}
                  {profile?.github && (
                      <a href={profile.github} target="_blank" rel="noopener noreferrer"
                         className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-sm">
                        <Github size={20} />
                      </a>
                  )}
                </div>
                
                <div className="w-full mt-6 pt-4 border-t border-dashed border-gray-200 dark:border-gray-700">
                   <div className="text-xs text-gray-600 dark:text-gray-500 tracking-wider">POSTS</div>
                   <div className="font-bold text-xl text-gray-700 dark:text-gray-200 mt-1">{posts.length}</div>
                </div>
              </div>
            </GlowCard>

            <GlowCard>
              <div className="bg-white/40 dark:bg-gray-950/60 rounded-2xl border border-white/40 dark:border-gray-700 overflow-hidden">
                 <TimeWeatherCard />
              </div>
            </GlowCard>

            <GlowCard>
              <div className="p-6 bg-white/40 dark:bg-gray-800/60 rounded-2xl border border-white/40 dark:border-gray-700 transition-colors duration-300">
                <h4 className="text-sky-600 dark:text-sky-400 font-bold mb-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-700 pb-2">
                  <span>🏷️</span> 标签云
                </h4>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setSelectedTag(null)} className={`px-3 py-1 rounded text-xs transition border ${!selectedTag ? 'bg-sky-600 border-sky-600 text-white' : 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>全部</button>
                  {allTags.map(tag => (
                    <button key={tag} onClick={() => setSelectedTag(tag)} className={`px-3 py-1 rounded text-xs transition border ${selectedTag === tag ? 'bg-sky-600 border-sky-600 text-white' : 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>{tag}</button>
                  ))}
                </div>
              </div>
            </GlowCard>
          </div>

        </div>
      </motion.section>
    </div>
  );
}