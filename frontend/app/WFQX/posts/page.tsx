"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Trash2, Plus, FileText, Loader2, Pencil } from "lucide-react";
import { API_ROUTES } from "@/lib/config";

interface Post {
  id: number;
  title: string;
  tags: string;
  created_at: string;
}

export default function PostsAdminPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch(API_ROUTES.POSTS);
        if (res.ok) {
          const data = await res.json();
          setPosts(data.sort((a: Post, b: Post) => b.id - a.id));
        }
      } catch (error) {
        console.error("获取失败", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("确定要删除这篇文章吗？此操作无法撤销。")) return;

    const token = localStorage.getItem("token");
    if (!token) return alert("请先登录");

    try {
      const res = await fetch(`${API_ROUTES.POSTS}/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (res.ok) {
        setPosts(posts.filter((p) => p.id !== id));
      } else {
        alert("删除失败，请检查权限");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-5 rounded-lg shadow-sm border border-gray-200">
        <div>
          <h2 className="text-xl font-bold text-gray-800">文章管理</h2>
          <p className="text-sm text-gray-500 mt-1">在这里发布和管理你的技术博客</p>
        </div>
        
        <Link 
          href="/WFQX/posts/editor" 
          className="flex items-center gap-2 bg-[#009688] hover:bg-[#00796b] text-white px-4 py-2 rounded-md transition-colors shadow-sm"
        >
          <Plus size={18} />
          <span>写文章</span>
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-40 text-gray-400 gap-2">
            <Loader2 className="animate-spin" /> 加载中...
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-medium text-gray-500 w-20">ID</th>
                <th className="px-6 py-4 font-medium text-gray-500">标题</th>
                <th className="px-6 py-4 font-medium text-gray-500 w-48">标签</th>
                <th className="px-6 py-4 font-medium text-gray-500 w-48">发布时间</th>
                <th className="px-6 py-4 font-medium text-gray-500 w-32 text-center">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4 text-gray-400">#{post.id}</td>
                  <td className="px-6 py-4 text-gray-800 font-medium">
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-gray-400" />
                      {post.title}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {post.tags ? (
                      <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs border border-blue-100">
                        {post.tags}
                      </span>
                    ) : (
                      <span className="text-gray-300 text-xs">无标签</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {post.created_at}
                  </td>
                    <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link 
                        href={`/WFQX/posts/editor?id=${post.id}`}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-md transition-colors" 
                        title="编辑"
                        >
                        <Pencil size={18} />
                        </Link>

                        <button 
                        onClick={() => handleDelete(post.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors" 
                        title="删除"
                        >
                        <Trash2 size={18} />
                        </button>
                    </div>
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        
        {!loading && posts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <FileText size={48} className="mb-4 text-gray-200" />
            <p>暂无文章，点击右上角开始创作</p>
          </div>
        )}
      </div>
    </div>
  );
}