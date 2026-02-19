"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation'; 
import { motion, useScroll, useTransform } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { GlowCard } from '@/components/GlowCard';
import { Github, Tv, Calendar, Clock, Heart, Home } from "lucide-react";
import Link from 'next/link';
import { API_ROUTES } from '@/lib/config';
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

export default function PostDetailPage() {
  const params = useParams();
  const postId = params.id; 

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [allPosts, setAllPosts] = useState<Post[]>([]); 
  const [liked, setLiked] = useState(false);

  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  useEffect(() => {
    if (!postId) return;
    const fetchPost = async () => {
      try {
        const res = await fetch(`${API_ROUTES.POSTS}/${postId}`);
        if (res.ok) {
          const data = await res.json();
          setPost(data);
        }
      } catch (error) {
        console.error("获取失败", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [postId]);

  useEffect(() => {
    const fetchSidebarData = async () => {
      try {
        const profileRes = await fetch(API_ROUTES.PROFILE);
        if (profileRes.ok) setProfile(await profileRes.json());

        const postsRes = await fetch(API_ROUTES.POSTS);
        if (postsRes.ok) setAllPosts(await postsRes.json());
      } catch (error) {
        console.error("侧边栏数据获取失败", error);
      }
    };
    fetchSidebarData();
  }, []);

  const handleLike = async () => {
    if (!post || liked) return;
    setPost(prev => prev ? { ...prev, likes: (prev.likes || 0) + 1 } : null);
    setLiked(true);
    try {
      const res = await fetch(`${API_ROUTES.POSTS}/${post.id}/like`, { method: 'POST' });
      if (res.ok) {
        const updatedData = await res.json();
        setPost(prev => {
           if (!prev) return null;
           return {
               ...prev,
               likes: (typeof updatedData.likes === 'number') ? updatedData.likes : prev.likes
           };
        });
      } else {
         setPost(prev => prev ? { ...prev, likes: Math.max(0, (prev.likes || 0) - 1) } : null);
         setLiked(false);
      }
    } catch (error) {
      console.error("点赞失败", error);
      setPost(prev => prev ? { ...prev, likes: Math.max(0, (prev.likes || 0) - 1) } : null);
      setLiked(false);
    }
  };

  const formatDate = (s: string) => {
    const date = new Date(s);
    return isNaN(date.getTime()) ? s : date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  return (
    <div className="relative w-full font-sans min-h-screen pt-24 pb-20 px-4 md:px-8">
      
      <motion.div 
        style={{ opacity: heroOpacity }}
        className="fixed top-0 left-0 w-full h-[40vh] bg-gradient-to-b from-sky-900/20 to-transparent pointer-events-none z-0"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        <div className="lg:col-span-3">
          {loading ? (
             <GlowCard><div className="p-20 text-center text-gray-400">文章加载中...</div></GlowCard>
          ) : post ? (
            <div className="space-y-6">
              <GlowCard>
                <article className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl min-h-[600px] rounded-2xl overflow-hidden transition-colors duration-300">
                  
                  <div className="p-8 pb-4 border-b border-gray-100/50 dark:border-gray-700/50">
                      <div className="flex gap-2 mb-4">
                        {post.tags && post.tags.split(/\||,|，/).map((tag, i) => (
                          <span key={i} className="px-3 py-1 bg-sky-100/80 dark:bg-sky-900/40 text-sky-600 dark:text-sky-300 text-xs font-bold rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
                        {post.title}
                      </h1>
                      <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400 font-mono">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} />
                          {formatDate(post.created_at)}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock size={16} />
                          <span>{post.content?.length || 0} 字</span>
                        </div>
                        <div className="flex items-center gap-2 text-pink-500">
                          <Heart size={16} fill="currentColor" />
                          <span>{post.likes || 0} 赞</span>
                        </div>
                      </div>
                  </div>

                  <div className="p-8 md:p-12">
                    <div className="prose prose-slate dark:prose-invert prose-lg max-w-none 
                      prose-headings:font-bold prose-headings:text-gray-800 dark:prose-headings:text-gray-100
                      prose-a:text-sky-600 dark:prose-a:text-sky-400 prose-img:rounded-xl">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          img: ({node, ...props}) => {
                            if (!props.src) return null;
                            return <img {...props} className="rounded-xl shadow-sm" />;
                          }
                        }}
                      >
                        {post.content}
                      </ReactMarkdown>
                    </div>
                  </div>

                </article>
              </GlowCard>
            </div>
          ) : (
            <GlowCard><div className="p-20 text-center text-gray-400">文章未找到</div></GlowCard>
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
                
                <div className="w-full mt-6 pt-4 border-t border-dashed border-gray-200 dark:border-gray-700">
                   <div className="text-xs text-gray-400 dark:text-gray-500 tracking-wider">POSTS</div>
                   <div className="font-bold text-xl text-gray-700 dark:text-gray-200 mt-1">{allPosts.length}</div>
                </div>
              </div>
            </GlowCard>

            <GlowCard>
              <div className="bg-white/40 dark:bg-gray-950/60 rounded-2xl border border-white/40 dark:border-gray-700 overflow-hidden">
                 <TimeWeatherCard />
              </div>
            </GlowCard>

            <GlowCard>
              <div className="p-6 flex flex-col gap-4 bg-white/40 dark:bg-gray-800/60 rounded-2xl border border-white/40 dark:border-gray-700">
                <button 
                  onClick={handleLike}
                  disabled={liked || !post}
                  className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition-all shadow-sm
                    ${liked 
                      ? 'bg-pink-100 dark:bg-pink-900/30 text-pink-500 cursor-default' 
                      : 'bg-white dark:bg-gray-700 hover:bg-pink-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 hover:text-pink-500'
                    }`}
                >
                  <Heart size={20} fill={liked ? "currentColor" : "none"} />
                  <span>{liked ? "已点赞" : "点赞文章"}</span>
                </button>

                <Link 
                  href="/#blog" 
                  className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center gap-2 font-bold transition-all shadow-lg shadow-sky-200 dark:shadow-none"
                >
                  <Home size={20} />
                  <span>返回首页</span>
                </Link>
              </div>
            </GlowCard>
        </div>

      </div>
    </div>
  );
}