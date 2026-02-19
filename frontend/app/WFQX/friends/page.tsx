"use client";

import { useState, useEffect } from "react";
import { Link as LinkIcon, Plus, Trash2, Upload, AlertTriangle } from "lucide-react";
import { API_ROUTES } from "@/lib/config";

interface FriendLink {
  id: number;
  name: string;
  url: string;
  icon: string;
  description?: string;
}

export default function FriendsAdminPage() {
  const [links, setLinks] = useState<FriendLink[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [icon, setIcon] = useState("");
  const [desc, setDesc] = useState("");
  const [uploading, setUploading] = useState(false);

  const fetchLinks = async () => {
    try {
      const res = await fetch(API_ROUTES.FRIENDS);
      if (res.ok) setLinks(await res.json());
    } catch (error) {
      console.error("加载友链失败", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const token = localStorage.getItem("token");
    if (!token) {
        alert("请先登录管理员账号！");
        return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(API_ROUTES.UPLOAD, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}` 
        },
        body: formData,
      });

      if (!res.ok) {
          const err = await res.json();
          throw new Error(err.detail || "上传失败");
      }
      
      const data = await res.json();
      setIcon(data.url); 
    } catch (error: any) {
      console.error(error);
      alert(`上传出错: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async () => {
    if (!name || !url || !icon) return alert("请填写完整信息");
    
    const token = localStorage.getItem("token");
    if (!token) return alert("请先登录");

    const res = await fetch(API_ROUTES.FRIENDS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify({ name, url, icon, description: desc }),
    });

    if (res.ok) {
      setName(""); setUrl(""); setIcon(""); setDesc("");
      fetchLinks();
    } else {
        alert("添加失败，请检查权限");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定删除吗？")) return;
    
    const token = localStorage.getItem("token");
    if (!token) return alert("请先登录");

    const res = await fetch(`${API_ROUTES.FRIENDS}/${id}`, {
      method: "DELETE",
      headers: {
          "Authorization": `Bearer ${token}` 
      }
    });

    if (res.ok) fetchLinks();
    else alert("删除失败");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
           <Plus size={24} className="text-[#009688]" /> 添加友链
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="网站名称" className="p-3 border rounded focus:ring-[#009688] outline-none" />
            <input value={url} onChange={e => setUrl(e.target.value)} placeholder="网站链接 (http://...)" className="p-3 border rounded focus:ring-[#009688] outline-none" />
            
            <div className="flex gap-2">
                <input value={icon} onChange={e => setIcon(e.target.value)} placeholder="图标地址" className="flex-1 p-3 border rounded focus:ring-[#009688] outline-none" />
                <label className="bg-gray-100 border rounded px-4 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition">
                    {uploading ? "..." : <Upload size={18} className="text-gray-600" />}
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                </label>
            </div>
            
            <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="描述 (选填)" className="p-3 border rounded focus:ring-[#009688] outline-none" />
        </div>
        
        <button onClick={handleAdd} className="mt-4 w-full py-3 bg-[#009688] text-white rounded font-bold hover:bg-[#00796b] transition">
            提交友链
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
         <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <LinkIcon size={24} className="text-gray-600" /> 友链列表
         </h2>
         
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {links.map(link => (
                <div key={link.id} className="flex items-center gap-4 p-4 border rounded-lg hover:shadow-md transition bg-gray-50 relative group">
                    <img src={link.icon} className="w-12 h-12 rounded-full border bg-white object-cover" onError={(e) => (e.currentTarget.src="/default-avatar.png")} />
                    <div className="flex-1 min-w-0">
                        <div className="font-bold text-gray-800 truncate">{link.name}</div>
                        <div className="text-xs text-gray-400 truncate">{link.url}</div>
                    </div>
                    <button 
                        onClick={() => handleDelete(link.id)}
                        className="absolute top-2 right-2 p-1.5 bg-red-100 text-red-500 rounded opacity-0 group-hover:opacity-100 transition hover:bg-red-500 hover:text-white"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            ))}
            {links.length === 0 && !loading && (
                <div className="col-span-full text-center py-10 text-gray-400">暂无友链</div>
            )}
         </div>
      </div>
    </div>
  );
}