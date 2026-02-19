"use client";

import { useState, useEffect } from "react";
import { Trash2, Send, MessageSquareQuote } from "lucide-react";
import { API_ROUTES } from "@/lib/config";

interface Thought {
  id: number;
  content: string;
  created_at: string;
}

export default function ThoughtsAdminPage() {
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [newContent, setNewContent] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchThoughts = async () => {
    try {
      const res = await fetch(API_ROUTES.THOUGHTS);
      if (res.ok) {
        const data = await res.json();
        setThoughts(data);
      }
    } catch (error) {
      console.error("Failed to fetch thoughts", error);
    }
  };

  useEffect(() => {
    fetchThoughts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;

    const token = localStorage.getItem("token");
    if (!token) return alert("请先登录");

    setLoading(true);
    try {
      const res = await fetch(API_ROUTES.THOUGHTS, {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({ content: newContent }),
      });

      if (res.ok) {
        setNewContent("");
        fetchThoughts();
      }
    } catch (error) {
      console.error("Error posting thought", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定要删除这条碎碎念吗？")) return;

    const token = localStorage.getItem("token");
    if (!token) return alert("请先登录");

    try {
      const res = await fetch(`${API_ROUTES.THOUGHTS}/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setThoughts(thoughts.filter((t) => t.id !== id));
      }
    } catch (error) {
      console.error("Error deleting thought", error);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <MessageSquareQuote size={24} /> 碎碎念管理
        </h2>

        <form onSubmit={handleSubmit} className="mb-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">发布新动态</label>
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="今天想说什么..."
              rows={4}
              className="w-full p-3 border rounded-lg focus:ring-[#009688] focus:border-[#009688] outline-none transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !newContent.trim()}
            className="flex items-center gap-2 bg-[#009688] hover:bg-[#00796b] text-white px-6 py-2 rounded-md transition-colors disabled:opacity-50"
          >
            <Send size={16} />
            <span>{loading ? "发布中..." : "发布"}</span>
          </button>
        </form>

        <div className="space-y-4">
          <h3 className="font-bold text-gray-700 pb-2 border-b">历史发布 ({thoughts.length})</h3>
          {thoughts.length === 0 ? (
            <p className="text-gray-400 text-center py-4">暂无内容</p>
          ) : (
            <div className="grid gap-4">
              {thoughts.map((thought) => (
                <div key={thought.id} className="group flex items-start justify-between bg-gray-50 p-4 rounded-lg border border-gray-100 hover:border-gray-300 transition-colors">
                  <div className="space-y-2">
                    <p className="text-gray-800 whitespace-pre-wrap">{thought.content}</p>
                    <p className="text-xs text-gray-400 font-mono">{thought.created_at}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(thought.id)}
                    className="text-gray-400 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="删除"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}