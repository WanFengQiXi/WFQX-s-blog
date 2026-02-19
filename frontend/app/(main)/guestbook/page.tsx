"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/GlowCard";
import { useAuth } from "@/context/AuthContext";
import { API_ROUTES } from "@/lib/config";
import { Send, MessageSquare, Heart, MessageCircle, CornerDownRight, Github, Tv } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import TimeWeatherCard from '@/components/TimeWeatherCard';

interface Reply {
  id: number;
  content: string;
  created_at: string;
  user_name: string;
  user_avatar: string;
  user_title?: string;
  is_admin: boolean; 
}

interface Comment {
  id: number;
  content: string;
  created_at: string;
  user_name: string;
  user_avatar: string;
  user_title?: string;
  is_admin: boolean; 
  likes: number; 
  replies: Reply[]; 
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

export default function GuestbookPage() {
  const { user } = useAuth();
  
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [replyingToId, setReplyingToId] = useState<number | null>(null); 
  const [replyContent, setReplyContent] = useState("");

  const [profile, setProfile] = useState<Profile | null>(null);
  const [allPosts, setAllPosts] = useState<Post[]>([]);

  const fetchComments = async () => {
    const res = await fetch(API_ROUTES.COMMENTS);
    if (res.ok) {
      const data = await res.json();
      setComments(data);
    }
  };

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
    fetchComments();
    fetchSidebarData();
  }, []);

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    setLoading(true);
    try {
        const token = localStorage.getItem("token");
        const headers: any = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(API_ROUTES.COMMENTS, {
            method: "POST",
            headers: headers,
            body: JSON.stringify({ content: newComment })
        });
        if (res.ok) {
            setNewComment("");
            fetchComments();
        } else {
            alert("留言失败");
        }
    } catch(err) {
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  const handleLike = async (id: number) => {
    setComments(prev => prev.map(c => c.id === id ? { ...c, likes: (c.likes || 0) + 1 } : c));
    try {
      await fetch(`${API_ROUTES.COMMENTS}/${id}/like`, { method: "POST" });
    } catch (e) {
      console.error(e); 
    }
  };

  const handleReplySubmit = async (commentId: number) => {
    if (!replyContent.trim()) return;
    try {
        const token = localStorage.getItem("token");
        const headers: any = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`${API_ROUTES.COMMENTS}/${commentId}/reply`, {
            method: "POST",
            headers: headers,
            body: JSON.stringify({ content: replyContent })
        });
        if (res.ok) {
            setReplyContent("");
            setReplyingToId(null); 
            fetchComments(); 
        } else {
            alert("回复失败");
        }
    } catch(err) {
        console.error(err);
    }
  };

  return (
    <div className="relative w-full font-sans min-h-screen pt-24 pb-20 px-4 md:px-8">
      <div className="fixed top-0 left-0 w-full h-[40vh] bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none z-0" />
      
      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        <div className="lg:col-span-3 space-y-6">
            <div className="flex items-center gap-3 mb-2 px-2">
                <MessageSquare className="text-purple-500" size={28} />
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">来者皆客</h1>
                <span className="text-gray-700 text-sm ml-2 mt-2">留下你的足迹...</span>
            </div>

            <GlowCard>
                <div className="bg-white/30 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl overflow-hidden shadow-sm border border-white/40 dark:border-gray-700 transition-colors">
                    <div className="p-6 md:p-8 border-b border-gray-100/30 dark:border-gray-700/50 bg-white/20 dark:bg-gray-700/20">
                        <div className="flex gap-4">
                            <img 
                                src={user ? user.avatar : "/default-guest.png"} 
                                className="w-10 h-10 rounded-full border border-white dark:border-gray-600 shadow-sm flex-shrink-0" 
                            />
                            <div className="flex-1 relative">
                                <textarea 
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder={user ? `欢迎回来，${user.username}。想说点什么？` : "欢迎留言..."}
                                    className="w-full p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50 focus:ring-2 focus:ring-purple-400 focus:outline-none bg-white/40 dark:bg-gray-900/50 min-h-[100px] resize-none transition-all text-gray-900 dark:text-gray-100 placeholder:text-gray-500"
                                />
                                <button 
                                    onClick={handleSubmit}
                                    disabled={loading || !newComment.trim()}
                                    className="absolute bottom-3 right-3 bg-purple-500 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-purple-600 disabled:opacity-50 transition flex items-center gap-2 shadow-lg shadow-purple-200 dark:shadow-none"
                                >
                                    <Send size={14} /> 发送
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-100/30 dark:divide-gray-700/30">
                        {comments.length === 0 ? (
                            <div className="text-center py-20 text-gray-500">
                            还没有人留言，快来抢沙发！
                            </div>
                        ) : (
                            <>
                                {comments.map((item) => (
                                    <div key={item.id} className="p-6 md:p-8 hover:bg-white/20 dark:hover:bg-white/5 transition-colors">
                                        <div className="flex gap-4">
                                            <div className="flex-shrink-0">
                                                <img 
                                                    src={item.user_avatar} 
                                                    alt={item.user_name} 
                                                    className="w-12 h-12 rounded-full border border-gray-100 dark:border-gray-600 shadow-sm object-cover" 
                                                />
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="font-bold text-gray-800 dark:text-gray-200 text-sm flex items-center gap-2">
                                                        {item.user_name} 
                                                        {item.is_admin && <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full">Admin</span>}
                                                        {!item.is_admin && item.user_title && (
                                                            <span className="text-[10px] bg-indigo-50 dark:bg-indigo-900/50 text-indigo-500 dark:text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-800 font-bold">
                                                                {item.user_title}
                                                            </span>
                                                        )}
                                                    </h4>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">{item.created_at}</span>
                                                </div>
                                                
                                                <p className="text-gray-900 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                                                    {item.content}
                                                </p>
                                                
                                                <div className="flex items-center gap-6 text-xs text-gray-500 dark:text-gray-400 pt-2">
                                                    <button onClick={() => handleLike(item.id)} className="flex items-center gap-1 hover:text-pink-500 transition-colors group">
                                                        <Heart size={14} className={`group-hover:fill-pink-500 ${item.likes > 0 ? 'text-pink-500 fill-pink-500' : ''}`}/> 
                                                        <span>{item.likes || 0}</span>
                                                    </button>
                                                    <button onClick={() => setReplyingToId(replyingToId === item.id ? null : item.id)} className="flex items-center gap-1 hover:text-purple-500 transition-colors">
                                                        <MessageCircle size={14} /> <span>回复</span>
                                                    </button>
                                                </div>

                                                <AnimatePresence>
                                                    {replyingToId === item.id && (
                                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="pt-4 overflow-hidden">
                                                            <div className="flex gap-3">
                                                                <div className="w-8 h-8 rounded-full bg-gray-100/50 dark:bg-gray-700/50 flex items-center justify-center flex-shrink-0"><CornerDownRight size={16} className="text-gray-500" /></div>
                                                                <div className="flex-1 relative">
                                                                    <input autoFocus value={replyContent} onChange={(e) => setReplyContent(e.target.value)} placeholder={`回复 ${item.user_name}...`} className="w-full px-4 py-2 pr-20 text-sm rounded-lg border border-gray-200/50 dark:border-gray-600 focus:ring-1 focus:ring-purple-400 focus:outline-none bg-white/40 dark:bg-gray-900/50 text-gray-900 dark:text-white placeholder:text-gray-500"/>
                                                                    <button onClick={() => handleReplySubmit(item.id)} disabled={!replyContent.trim()} className="absolute right-1 top-1 bottom-1 bg-purple-500 text-white px-3 text-xs rounded-md font-bold hover:bg-purple-600 disabled:opacity-50 transition">发送</button>
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>

                                                {item.replies && item.replies.length > 0 && (
                                                    <div className="mt-4 bg-white/20 dark:bg-gray-700/20 rounded-xl p-4 space-y-3 border border-gray-100/20 dark:border-gray-700/30">
                                                        {item.replies.map(reply => (
                                                            <div key={reply.id} className="flex gap-3">
                                                                <img src={reply.user_avatar} className="w-8 h-8 rounded-full border border-white dark:border-gray-600 shadow-sm object-cover flex-shrink-0" />
                                                                <div className="flex-1">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                                                                            {reply.user_name}
                                                                            {reply.is_admin && <span className="text-[9px] bg-red-500 text-white px-1 py-0.5 rounded-full">Admin</span>}
                                                                            {!reply.is_admin && reply.user_title && <span className="text-[9px] bg-indigo-50 dark:bg-indigo-900/50 text-indigo-500 dark:text-indigo-300 px-1 py-0.5 rounded border border-indigo-100 dark:border-indigo-800">{reply.user_title}</span>}
                                                                        </span>
                                                                        <span className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">{reply.created_at}</span>
                                                                    </div>
                                                                    <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">{reply.content}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div className="py-6 flex items-center justify-center gap-4 opacity-40 select-none"><div className="h-px w-8 bg-gray-400"></div><span className="text-[10px] text-gray-500 tracking-widest">已经到底了</span><div className="h-px w-8 bg-gray-400"></div></div>
                            </>
                        )}
                    </div>
                </div>
            </GlowCard>
        </div>

        <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-32 h-fit">
            <GlowCard>
              <div className="p-6 flex flex-col items-center text-center relative overflow-hidden bg-white/40 dark:bg-gray-800/60 rounded-2xl border border-white/40 dark:border-gray-700">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-400/20 dark:bg-purple-600/10 blur-[50px] rounded-full pointer-events-none"></div>
                <div className="relative w-24 h-24 mb-4 rounded-2xl overflow-hidden border-2 border-white/20 dark:border-gray-600 shadow-lg group">
                  {profile?.avatar ? (
                    <img src={profile.avatar} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full bg-gray-700 flex items-center justify-center text-xs text-gray-400">Loading</div>
                  )}
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{profile?.name || "Loading..."}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 font-mono border-t border-b border-gray-100 dark:border-gray-700 py-2 w-full max-w-[200px]">
                  {profile?.bio || "..."}
                </p>
                
                <div className="flex gap-4">
                  {profile?.bilibili && (<a href={profile.bilibili} target="_blank" className="p-2 bg-[#ff709f]/10 dark:bg-[#ff709f]/20 text-[#ff709f] rounded-lg hover:bg-[#ff709f] hover:text-white transition-all shadow-sm"><Tv size={20} /></a>)}
                  {profile?.github && (<a href={profile.github} target="_blank" className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-sm"><Github size={20} /></a>)}
                </div>
                <div className="w-full mt-6 pt-4 border-t border-dashed border-gray-200 dark:border-gray-700"><div className="text-xs text-gray-600 dark:text-gray-500 tracking-wider">POSTS</div><div className="font-bold text-xl text-gray-700 dark:text-gray-200 mt-1">{allPosts.length}</div></div>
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