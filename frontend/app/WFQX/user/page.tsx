"use client";

import { useState, useEffect } from "react";
import { Users, Edit, Upload, Save, User as UserIcon } from "lucide-react";
import { API_ROUTES } from "@/lib/config";
import { useAuth } from "@/context/AuthContext";

interface User {
  id: number;
  username: string;
  avatar: string;
  title: string;
  email: string;
}

export default function UsersAdminPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch(API_ROUTES.USERS, {
         headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
         setUsers(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const startEdit = (user: User) => {
    setEditingId(user.id);
    setEditTitle(user.title || "");
    setEditAvatar(user.avatar);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    try {
      const res = await fetch(API_ROUTES.UPLOAD, { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setEditAvatar(data.url);
      }
    } catch (err) {
      alert("上传失败");
    }
  };

  const handleSave = async (id: number) => {
    setIsUpdating(true);
    try {
        const res = await fetch(`${API_ROUTES.USERS}/${id}`, {
            method: "PUT",
            headers: { 
                "Content-Type": "application/json", 
                "Authorization": `Bearer ${token}` 
            },
            body: JSON.stringify({
                title: editTitle,
                avatar: editAvatar
            })
        });
        if (res.ok) {
            setUsers(prev => prev.map(u => u.id === id ? { ...u, title: editTitle, avatar: editAvatar } : u));
            setEditingId(null);
        } else {
            alert("保存失败");
        }
    } catch (e) {
        console.error(e);
    } finally {
        setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
       <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
             <Users className="text-[#009688]" /> 游客管理 ({users.length})
          </h2>

          <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
                <thead>
                   <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm">
                      <th className="p-4 font-medium">用户</th>
                      <th className="p-4 font-medium">头衔 (Title)</th>
                      <th className="p-4 font-medium">操作</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                   {users.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50 transition">
                         <td className="p-4 flex items-center gap-3">
                            {editingId === user.id ? (
                                <div className="relative w-10 h-10 group cursor-pointer">
                                    <img src={editAvatar} className="w-10 h-10 rounded-full object-cover border-2 border-[#009688]" />
                                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                        <Upload size={14} className="text-white" />
                                    </div>
                                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
                                </div>
                            ) : (
                                <img src={user.avatar} className="w-10 h-10 rounded-full object-cover border border-gray-100" />
                            )}
                            <div>
                                <div className="font-bold text-gray-800 text-sm">{user.username}</div>
                                <div className="text-xs text-gray-400">{user.email}</div>
                            </div>
                         </td>
                         
                         <td className="p-4">
                            {editingId === user.id ? (
                                <input 
                                    value={editTitle} 
                                    onChange={e => setEditTitle(e.target.value)}
                                    className="p-2 border rounded focus:ring-2 focus:ring-[#009688] outline-none text-sm w-32"
                                    placeholder="输入头衔..."
                                />
                            ) : (
                                user.title ? (
                                    <span className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded text-xs font-bold border border-indigo-100">
                                        {user.title}
                                    </span>
                                ) : (
                                    <span className="text-gray-300 text-xs">-</span>
                                )
                            )}
                         </td>

                         <td className="p-4">
                            {editingId === user.id ? (
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => handleSave(user.id)}
                                        disabled={isUpdating}
                                        className="p-2 bg-[#009688] text-white rounded hover:bg-[#00796b]"
                                    >
                                        <Save size={16} />
                                    </button>
                                    <button 
                                        onClick={() => setEditingId(null)}
                                        className="p-2 bg-gray-200 text-gray-600 rounded hover:bg-gray-300"
                                    >
                                        取消
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    onClick={() => startEdit(user)}
                                    className="p-2 text-gray-400 hover:text-[#009688] hover:bg-[#009688]/10 rounded transition"
                                >
                                    <Edit size={18} />
                                </button>
                            )}
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
             {users.length === 0 && <div className="text-center py-10 text-gray-400">暂无注册游客</div>}
          </div>
       </div>
    </div>
  );
}