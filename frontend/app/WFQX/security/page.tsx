"use client";

import { useState, useEffect } from "react";
import { Shield, Save, User, Key } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { API_ROUTES } from "@/lib/config";

export default function SecurityPage() {
  const { token, refreshUser } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(API_ROUTES.AUTH_ME, {
        headers: { "Authorization": `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setUsername(data.username))
    .catch(err => console.error(err));
  }, [token]);

  const handleUpdate = async () => {
    setLoading(true);
    try {
        const res = await fetch(API_ROUTES.AUTH_UPDATE, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                username: username,
                password: password || undefined 
            })
        });
        
        if (res.ok) {
            alert("账号信息已更新！");
            setPassword("");
            refreshUser();
        } else {
            alert("更新失败");
        }
    } catch (e) {
        alert("网络错误");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
       <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
             <Shield className="text-[#009688]" /> 管理员账号设置
          </h2>

          <div className="space-y-6">
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">修改管理员用户名</label>
                <div className="relative">
                    <User className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#009688] outline-none"
                    />
                </div>
             </div>

             <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">重置登录密码</label>
                <div className="relative">
                    <Key className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input 
                        type="password"
                        placeholder="不修改请留空"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-[#009688] outline-none"
                    />
                </div>
                <p className="text-xs text-gray-400 mt-2">
                   注意：修改密码后，您之前的备用码依然有效（除非您使用备用码登录过）。
                </p>
             </div>
             
             <div className="bg-yellow-50 text-yellow-700 text-sm p-4 rounded border border-yellow-200">
                <strong>关于备用码：</strong> 为了安全起见，备用码在注册时只显示一次，此处无法查看或重置。如果您丢失了备用码且忘记了密码，您可能需要重置数据库。
             </div>

             <button 
                onClick={handleUpdate}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 bg-[#009688] text-white rounded-lg hover:bg-[#00796b] transition disabled:opacity-50"
             >
                <Save size={18} /> {loading ? "保存中..." : "保存更改"}
             </button>
          </div>
       </div>
    </div>
  );
}