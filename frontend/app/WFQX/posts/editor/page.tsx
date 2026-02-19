"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Save, ArrowLeft, Calendar, Tag, FileText, Eye } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { API_ROUTES } from "@/lib/config";

function EditorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const postId = searchParams.get("id");
  const isEditing = !!postId;

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);
  

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    tags: "", 
    created_at: "", // YYYY-MM-DD HH:MM:SS
  });

  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");

  useEffect(() => {
    if (isEditing) {
      fetch(`${API_ROUTES.POSTS}/${postId}`)
        .then((res) => res.json())
        .then((data) => {
          setFormData({
            title: data.title,
            content: data.content,
            tags: data.tags || "",
            created_at: data.created_at,
          });
        })
        .finally(() => setInitialLoading(false));
    } else {
      const now = new Date();
      const timeStr = now.getFullYear() + "-" + 
        String(now.getMonth() + 1).padStart(2, '0') + "-" + 
        String(now.getDate()).padStart(2, '0') + " " + 
        String(now.getHours()).padStart(2, '0') + ":" + 
        String(now.getMinutes()).padStart(2, '0') + ":" + 
        String(now.getSeconds()).padStart(2, '0');
      
      setFormData(prev => ({ ...prev, created_at: timeStr }));
    }
  }, [isEditing, postId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      alert("标题和内容不能为空");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
        alert("登录已过期，请重新登录！");
        return;
    }

    setLoading(true);
    try {
      const url = isEditing ? `${API_ROUTES.POSTS}/${postId}` : API_ROUTES.POSTS;
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method: method,
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        alert(isEditing ? "修改成功" : "发布成功");
        router.push("/WFQX/posts"); 
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`操作失败: ${errData.detail || "未知错误"}`);
      }
    } catch (error) {
      console.error(error);
      alert("网络错误");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <div className="p-10 text-center text-gray-500">加载文章中...</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200 sticky top-4 z-20">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="text-gray-500 hover:text-gray-800 transition">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-bold text-gray-800">
            {isEditing ? "编辑文章" : "写新文章"}
          </h2>
        </div>
        
        <div className="flex gap-3">
           <div className="flex bg-gray-100 p-1 rounded-lg">
              <button 
                onClick={() => setActiveTab("write")}
                className={`px-3 py-1.5 text-sm rounded-md flex items-center gap-2 transition-all ${activeTab === 'write' ? 'bg-white shadow text-[#009688]' : 'text-gray-500'}`}
              >
                <FileText size={16} /> 编辑
              </button>
              <button 
                onClick={() => setActiveTab("preview")}
                className={`px-3 py-1.5 text-sm rounded-md flex items-center gap-2 transition-all ${activeTab === 'preview' ? 'bg-white shadow text-[#009688]' : 'text-gray-500'}`}
              >
                <Eye size={16} /> 预览
              </button>
           </div>

           <button 
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 bg-[#009688] hover:bg-[#00796b] text-white px-6 py-2 rounded-md transition-colors shadow-sm disabled:opacity-50"
          >
            <Save size={18} />
            <span>{loading ? "保存中..." : "发布文章"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 space-y-4">
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="请输入文章标题..."
            className="w-full text-2xl font-bold p-4 border-none rounded-lg shadow-sm focus:ring-0 placeholder:text-gray-300"
          />

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 min-h-[600px] relative">
            {activeTab === "write" ? (
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                placeholder="开始使用 Markdown 写作..."
                className="w-full h-full min-h-[600px] p-6 resize-none focus:outline-none text-gray-700 leading-relaxed font-mono"
              ></textarea>
            ) : (
              <div className="prose prose-slate max-w-none p-8">
                 <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {formData.content || "*暂无内容*"}
                 </ReactMarkdown>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          
          <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 space-y-3">
            <h3 className="font-bold text-gray-700 flex items-center gap-2">
              <Tag size={18} /> 标签设置
            </h3>
            <div className="text-xs text-gray-400">使用竖线 | 分隔多个标签</div>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="例如：React|前端|Next.js"
              className="w-full p-2 border border-gray-300 rounded focus:border-[#009688] focus:outline-none text-sm"
            />

            <div className="flex flex-wrap gap-2 mt-2">
              {formData.tags.split("|").map((tag, i) => (
                tag.trim() && <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded border">{tag}</span>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 space-y-3">
            <h3 className="font-bold text-gray-700 flex items-center gap-2">
              <Calendar size={18} /> 发布时间
            </h3>
            <div className="text-xs text-gray-400">格式：YYYY-MM-DD HH:MM:SS</div>
            <input
              type="text"
              name="created_at"
              value={formData.created_at}
              onChange={handleChange}
              placeholder="2026-02-01 12:00:00"
              className="w-full p-2 border border-gray-300 rounded focus:border-[#009688] focus:outline-none text-sm font-mono"
            />
             <p className="text-xs text-gray-400">
               如果不确定格式，可以保持默认，即为“当前时间”。
             </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading Editor...</div>}>
      <EditorContent />
    </Suspense>
  );
}