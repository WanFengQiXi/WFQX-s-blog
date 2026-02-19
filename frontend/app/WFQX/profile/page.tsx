"use client";

import { useState, useEffect } from "react";
import { Save, Upload, User, Github, Tv } from "lucide-react"; 
import { API_ROUTES } from "@/lib/config";

export default function ProfileAdminPage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    avatar: "",
    bilibili: "",
    github: "",
  });

  useEffect(() => {
    fetch(API_ROUTES.PROFILE)
      .then((res) => res.json())
      .then((data) => {
        setFormData({
          name: data.name || "",
          bio: data.bio || "",
          avatar: data.avatar || "",
          bilibili: data.bilibili || "",
          github: data.github || "",
        });
      });
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    const uploadData = new FormData();
    uploadData.append("file", file);

    const token = localStorage.getItem("token");
    if (!token) return alert("请先登录");

    setLoading(true);
    try {
      const res = await fetch(API_ROUTES.UPLOAD, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }, 
        body: uploadData,
      });
      if (res.ok) {
        const data = await res.json();
        setFormData((prev) => ({ ...prev, avatar: data.url }));
      } else {
        alert("图片上传失败");
      }
    } catch (error) {
      console.error(error);
      alert("网络错误");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem("token");
    if (!token) return alert("请先登录");

    setLoading(true);
    try {
      const res = await fetch(API_ROUTES.PROFILE, {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        alert("名片保存成功！");
      } else {
        alert("保存失败");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <User size={24} /> 个人名片设置
        </h2>

        <div className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="relative w-24 h-24 rounded-full overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 flex-shrink-0 group">
              {formData.avatar ? (
                <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">无头像</div>
              )}
              <label className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                <Upload size={20} />
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
            <div className="text-sm text-gray-500">
              <p className="font-bold text-gray-700">头像设置</p>
              <p>点击图片区域上传。建议尺寸 200x200。</p>
            </div>
          </div>

          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border rounded focus:ring-[#009688] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">个性签名 (Bio)</label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={3}
                className="w-full p-2 border rounded focus:ring-[#009688] focus:outline-none resize-none"
              />
            </div>
          </div>

          <div className="grid gap-4 pt-4 border-t">
            <h3 className="font-bold text-gray-700">社交链接</h3>
            <div className="flex items-center gap-3">
              <Tv className="text-pink-400" />
              <input
                type="text"
                placeholder="Bilibili 主页链接"
                value={formData.bilibili}
                onChange={(e) => setFormData({ ...formData, bilibili: e.target.value })}
                className="flex-1 p-2 border rounded focus:ring-[#009688] focus:outline-none text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <Github className="text-gray-800" />
              <input
                type="text"
                placeholder="GitHub 主页链接"
                value={formData.github}
                onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                className="flex-1 p-2 border rounded focus:ring-[#009688] focus:outline-none text-sm"
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 bg-[#009688] hover:bg-[#00796b] text-white px-6 py-2 rounded-md transition-colors disabled:opacity-50"
            >
              <Save size={18} />
              <span>{loading ? "保存中..." : "保存设置"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}