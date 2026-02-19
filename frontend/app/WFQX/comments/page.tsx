"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Trash2, CornerDownRight, AlertCircle } from "lucide-react";
import { API_ROUTES } from "@/lib/config";

interface Reply {
  id: number;
  content: string;
  created_at: string;
  user_name: string;
  user_avatar: string;
}

interface Comment {
  id: number;
  content: string;
  created_at: string;
  user_name: string;
  user_avatar: string;
  likes: number;
  replies: Reply[];
}

export default function CommentsAdminPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchComments = async () => {
    try {
      const res = await fetch(API_ROUTES.COMMENTS);
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (error) {
      console.error("Failed to fetch comments", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleDeleteComment = async (id: number) => {
    if (!confirm("⚠️ 警告：删除主留言将会连同它的所有回复一起删除！确定要继续吗？")) return;

    try {
      const res = await fetch(`${API_ROUTES.COMMENTS}/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setComments(prev => prev.filter(c => c.id !== id));
      } else {
        alert("删除失败");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteReply = async (replyId: number, parentId: number) => {
    if (!confirm("确定要删除这条回复吗？")) return;

    try {
      const res = await fetch(`${API_ROUTES.COMMENTS}/reply/${replyId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setComments(prev => prev.map(c => {
          if (c.id === parentId) {
            return {
              ...c,
              replies: c.replies.filter(r => r.id !== replyId)
            };
          }
          return c;
        }));
      } else {
        alert("删除失败");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <MessageSquare size={24} className="text-purple-500" /> 留言管理
        </h2>

        {loading ? (
          <div className="text-center py-10 text-gray-400">加载中...</div>
        ) : comments.length === 0 ? (
          <div className="text-center py-10 text-gray-400">暂无留言</div>
        ) : (
          <div className="space-y-6">
            {comments.map((comment) => (
              <div key={comment.id} className="bg-gray-50 rounded-xl p-4 border border-gray-100 group">
                
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <img 
                      src={comment.user_avatar} 
                      className="w-10 h-10 rounded-full border border-white shadow-sm object-cover" 
                    />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-gray-800 text-sm">{comment.user_name}</span>
                        <span className="text-xs text-gray-400 font-mono">{comment.created_at}</span>
                      </div>
                      <p className="text-gray-700 text-sm whitespace-pre-wrap">{comment.content}</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => handleDeleteComment(comment.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="删除整条留言"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-4 pl-4 md:pl-12 space-y-3">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="relative bg-white p-3 rounded-lg border border-gray-100 flex items-start justify-between group/reply">
                        <div className="absolute -left-3 top-4 w-3 h-4 border-l border-b border-gray-300 rounded-bl-lg"></div>
                        
                        <div className="flex items-start gap-3 flex-1">
                           <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 mt-1">
                              <CornerDownRight size={14} className="text-gray-400" />
                           </div>
                           <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-700 text-xs">{reply.user_name}</span>
                                <span className="text-[10px] text-gray-400 font-mono">{reply.created_at}</span>
                              </div>
                              <p className="text-gray-600 text-xs mt-1">{reply.content}</p>
                           </div>
                        </div>

                        <button 
                          onClick={() => handleDeleteReply(reply.id, comment.id)}
                          className="opacity-0 group-hover/reply:opacity-100 p-1.5 text-gray-300 hover:text-red-500 transition-all"
                          title="删除这条回复"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}