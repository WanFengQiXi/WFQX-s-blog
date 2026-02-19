"use client";

import { useState } from "react";
import { User, X, Camera } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { API_ROUTES } from "@/lib/config";
import { motion, AnimatePresence } from "framer-motion";

export default function UserWidget() {
  const { user, login, logout, refreshUser, token } = useAuth();
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    avatar: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (authMode === "register") {
        if (formData.password !== formData.confirmPassword) throw new Error("两次密码不一致");
        
        const res = await fetch(API_ROUTES.AUTH_REGISTER, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: formData.username,
            email: formData.email,
            password: formData.password
          }),
        });
        
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.detail || "注册失败");
        }
        setAuthMode("login");
        alert("注册成功，请登录");

      } else {
        const formBody = new URLSearchParams();
        formBody.append('username', formData.username);
        formBody.append('password', formData.password); 

        const res = await fetch(API_ROUTES.AUTH_LOGIN, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: formBody,
        });

        if (!res.ok) throw new Error("用户名或密码错误");
        const data = await res.json();
        login(data.access_token);
        setShowAuthModal(false);
        setFormData({ ...formData, password: "" });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    
    if (!token) {
        alert("请先登录");
        return;
    }

    const file = e.target.files[0];
    const uploadData = new FormData();
    uploadData.append("file", file);

    try {
      const res = await fetch(API_ROUTES.UPLOAD, { 
          method: "POST", 
          headers: { "Authorization": `Bearer ${token}` },
          body: uploadData 
      });
      
      if (res.ok) {
        const data = await res.json();
        
        await fetch(API_ROUTES.AUTH_UPDATE, {
             method: "POST",
             headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ avatar: data.url })
        });
        refreshUser();
      } else {
        alert("头像上传失败");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <div className="fixed top-6 right-6 z-[9999]">
        {user ? (
          <button 
              onClick={() => setShowProfileModal(true)}
              className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-lg hover:scale-105 transition-transform"
          >
              <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
          </button>
        ) : (
          <button
            onClick={() => setShowAuthModal(true)}
            className="w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center text-gray-600 hover:text-sky-500 hover:scale-110 transition-all cursor-pointer"
          >
            <User size={20} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showAuthModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
              <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
                {authMode === "login" ? "欢迎回来" : "账号注册"}
              </h2>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === "register" && (
                  <input
                    name="email"
                    type="email"
                    placeholder="邮箱"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                )}
                <input
                    name="username"
                    type="text"
                    placeholder="用户名"
                    required
                    value={formData.username}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <input
                    name="password"
                    type="password"
                    placeholder="密码"
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                {authMode === "register" && (
                  <input
                    name="confirmPassword"
                    type="password"
                    placeholder="确认密码"
                    required
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                )}

                {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                <button 
                    disabled={loading}
                    type="submit" 
                    className="w-full py-3 bg-sky-500 text-white rounded-lg font-bold hover:bg-sky-600 transition disabled:opacity-50"
                >
                    {loading ? "处理中..." : (authMode === "login" ? "登录" : "注册")}
                </button>
              </form>

              <div className="mt-4 text-center text-sm text-gray-500">
                {authMode === "login" ? "还没有账号？" : "已有账号？"}
                <button 
                  onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setError(""); }}
                  className="text-sky-500 font-bold ml-1 hover:underline"
                >
                  {authMode === "login" ? "注册" : "去登录"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showProfileModal && user && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          >
             <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
                <button onClick={() => setShowProfileModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <X size={20} />
                </button>
                <h2 className="text-xl font-bold mb-6 text-gray-800">个人资料</h2>
                <div className="flex flex-col items-center mb-6">
                    <div className="relative w-24 h-24 rounded-full overflow-hidden group">
                        <img src={user.avatar} className="w-full h-full object-cover" />
                        <label className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition">
                            <Camera size={24} />
                            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                        </label>
                    </div>
                    <p className="mt-2 font-bold text-lg">{user.username}</p>
                </div>
                <button 
                    onClick={() => { logout(); setShowProfileModal(false); }}
                    className="w-full py-2 text-red-500 hover:bg-red-50 rounded border border-red-100"
                >
                    退出登录
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}