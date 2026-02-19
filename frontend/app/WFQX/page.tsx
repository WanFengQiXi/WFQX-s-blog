"use client";

import { useEffect, useState } from "react";
import { LayoutDashboard, MessageSquareQuote, MessageSquare, Users, Link as LinkIcon, Activity } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { API_ROUTES } from "@/lib/config";

interface Stats {
  post_count: number;
  thought_count: number;
  comment_count: number;
  user_count: number;
  friend_count: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(API_ROUTES.STATS, {
           headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
           setStats(await res.json());
        }
      } catch (err) {
        console.error("加载统计数据失败", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const StatCard = ({ title, count, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between hover:shadow-md transition-shadow">
      <div>
        <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-800">
            {loading ? "-" : count}
        </h3>
      </div>
      <div className={`p-4 rounded-full ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">概览</h1>
        <p className="text-gray-500 mt-2">
           欢迎回来，{user?.username}。这里是你的控制台。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
            title="文章总数" 
            count={stats?.post_count || 0} 
            icon={LayoutDashboard} 
            color="bg-blue-500" 
        />
        <StatCard 
            title="碎碎念" 
            count={stats?.thought_count || 0} 
            icon={MessageSquareQuote} 
            color="bg-purple-500" 
        />
        <StatCard 
            title="收到留言" 
            count={stats?.comment_count || 0} 
            icon={MessageSquare} 
            color="bg-pink-500" 
        />
        <StatCard 
            title="注册游客" 
            count={stats?.user_count || 0} 
            icon={Users} 
            color="bg-orange-500" 
        />
        <StatCard 
            title="友情链接" 
            count={stats?.friend_count || 0} 
            icon={LinkIcon} 
            color="bg-green-500" 
        />
      </div>
    </div>
  );
}