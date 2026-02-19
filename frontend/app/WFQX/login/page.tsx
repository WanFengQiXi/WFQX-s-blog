"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Key, Lock, AlertTriangle, Smartphone, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { API_ROUTES } from "@/lib/config";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [mode, setMode] = useState<"login" | "register">("login");
  const [useBackup, setUseBackup] = useState(false);
  
  const [formData, setFormData] = useState({ username: "", password: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [newBackupCodes, setNewBackupCodes] = useState<string[] | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (mode === "register") {
        const res = await fetch(API_ROUTES.AUTH_ADMIN_REGISTER, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        });
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.detail || "注册失败");
        
        setNewBackupCodes(data.backup_codes);

      } else {
        const formBody = new URLSearchParams();
        formBody.append('username', formData.username);
        formBody.append('password', formData.password); 

        const res = await fetch(API_ROUTES.AUTH_LOGIN, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: formBody,
        });

        if (!res.ok) throw new Error("管理员认证失败");
        
        const data = await res.json();
        
        login(data.access_token);

        router.push("/WFQX"); 
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (newBackupCodes) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
         <div className="bg-white rounded-2xl w-full max-w-md p-8 text-center shadow-2xl animate-in fade-in zoom-in duration-300">
             <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={32} />
             </div>
             <h2 className="text-2xl font-bold text-gray-800 mb-2">生成管理员备用码</h2>
             <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                这是您恢复后台访问权限的<strong>唯一凭证</strong>。<br/>
                系统不存储明文，请立即<strong>拍照</strong>或<strong>截图</strong>保存。
             </p>
             <div className="bg-gray-100 p-4 rounded-xl grid grid-cols-2 gap-3 mb-8 font-mono text-lg font-bold text-gray-700 tracking-wider border border-gray-200">
                {newBackupCodes.map(code => (
                    <div key={code} className="bg-white py-2 rounded shadow-sm select-all">
                        {code}
                    </div>
                ))}
             </div>
             <button 
                onClick={() => { setNewBackupCodes(null); setMode("login"); }}
                className="w-full py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-200"
             >
                <Smartphone size={18} /> 我已拍照保存，去登录
             </button>
         </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
       <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl flex flex-col">
          <div className="bg-[#009688] p-8 text-center text-white relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-full bg-white/10 opacity-50 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
             <Shield size={48} className="mx-auto mb-3 opacity-90 relative z-10" />
             <h1 className="text-2xl font-bold tracking-wide relative z-10">WFQX 后台管理系统</h1>
             <p className="text-white/80 text-sm mt-1 relative z-10">
                {mode === "login" ? "High Security Access" : "Admin Initialization"}
             </p>
          </div>

          <div className="p-8">
             <form onSubmit={handleSubmit} className="space-y-5">
                {mode === "register" && (
                    <div className="relative">
                        <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
                        <input 
                            type="email" 
                            placeholder="管理员邮箱"
                            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                            value={formData.email}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                            required
                        />
                    </div>
                )}
                
                <div className="relative">
                    <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="管理员用户名"
                        className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009688] outline-none transition-all"
                        value={formData.username}
                        onChange={e => setFormData({...formData, username: e.target.value})}
                        required
                    />
                </div>

                <div className="relative">
                    <input 
                        type={useBackup ? "text" : "password"}
                        placeholder={mode === "register" ? "设置高强度密码" : (useBackup ? "输入8位备用码" : "管理员密码")}
                        className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009688] outline-none transition-all font-mono"
                        value={formData.password}
                        onChange={e => setFormData({...formData, password: e.target.value})}
                        required
                    />
                    <div className="absolute left-3 top-3.5 text-gray-400">
                        {useBackup ? <Key size={18} /> : <Lock size={18} />}
                    </div>
                </div>

                {mode === "login" && (
                    <div className="flex justify-end">
                        <button 
                            type="button"
                            onClick={() => { setUseBackup(!useBackup); setFormData({...formData, password: ""}); }}
                            className="text-sm text-[#009688] hover:underline font-medium"
                        >
                            {useBackup ? "返回密码登录" : "忘记密码？使用备用码"}
                        </button>
                    </div>
                )}

                {error && (
                    <div className="p-3 bg-red-50 text-red-500 text-sm rounded-lg text-center border border-red-100 flex items-center justify-center gap-2">
                        <AlertTriangle size={16} /> {error}
                    </div>
                )}

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-3 bg-[#20222a] text-white rounded-lg font-bold hover:bg-black transition-all disabled:opacity-50 shadow-lg"
                >
                    {loading ? "验证中..." : (mode === "login" ? "进入后台" : "立即注册")}
                </button>
             </form>

             <div className="mt-6 text-center pt-4 border-t border-gray-100">
                 <button 
                    onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
                    className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                 >
                    {mode === "login" ? "初始化注册 (仅限首次)" : "返回登录"}
                 </button>
             </div>
          </div>
       </div>
    </div>
  );
}