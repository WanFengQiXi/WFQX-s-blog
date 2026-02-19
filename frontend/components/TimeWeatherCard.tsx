"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/GlowCard";
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudFog, MapPin, Loader2, Wind } from "lucide-react";

// ⚠️ 你的高德 Key
const AMAP_KEY = "xxxxxxxxx"; 

// --- 缓存配置 ---
const CACHE_KEY = "wfqx_weather_data"; 
const CACHE_DURATION = 30 * 60 * 1000; 

export default function TimeWeatherCard() {
  const [time, setTime] = useState<Date | null>(null);
  
  const [weather, setWeather] = useState<{
    city: string;
    temp: number;
    code: number;
  } | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  //时间跳动
  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  //获取数据
  useEffect(() => {
    const fetchData = async () => {
      //检查缓存
      try {
        const cachedStr = localStorage.getItem(CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          const now = Date.now();
          // 30分钟内
          if (now - cached.timestamp < CACHE_DURATION) {
            console.log("使用缓存的天气数据");
            setWeather(cached.data);
            setLoading(false);
            return; 
          }
        }
      } catch (e) {
        console.warn("读取缓存失败", e);
      }

      // 缓存无效
      if (!AMAP_KEY) {
        setError("无Key");
        setLoading(false);
        return;
      }

      try {
        //⚠️高德 IP 定位（若不想使用高德，修改这里）
        const ipRes = await fetch(`https://restapi.amap.com/v3/ip?key=${AMAP_KEY}`);
        if (!ipRes.ok) throw new Error("定位失败");
        const ipData = await ipRes.json();

        if (ipData.status !== "1") throw new Error(ipData.info);

        const cityName = (typeof ipData.city === 'string' && ipData.city.length > 0) ? ipData.city : ipData.province;
        const rectangle = ipData.rectangle; 
        
        if (!rectangle || typeof rectangle !== 'string') {
             throw new Error("无法获取坐标");
        }

        const leftTop = rectangle.split(';')[0];
        const [lng, lat] = leftTop.split(',');

        //Open-Meteo 天气
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`
        );
        
        if (!weatherRes.ok) throw new Error("天气接口异常");
        const weatherData = await weatherRes.json();

        const newWeatherData = {
          city: cityName,
          temp: Math.round(weatherData.current_weather.temperature),
          code: weatherData.current_weather.weathercode
        };

        setWeather(newWeatherData);

        //写入缓存
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          data: newWeatherData,
          timestamp: Date.now()
        }));

      } catch (err: any) {
        console.error("数据获取出错:", err);
        setError(err.message || "获取失败");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);


  const getWeatherIcon = (code: number) => {
    if (code === 0 || code === 1) return <Sun size={16} className="text-orange-400" />;
    if (code === 2 || code === 3) return <Cloud size={16} className="text-gray-400" />;
    if (code >= 45 && code <= 48) return <CloudFog size={16} className="text-slate-400" />;
    if (code >= 51 && code <= 67) return <CloudRain size={16} className="text-blue-400" />;
    if (code >= 71 && code <= 77) return <CloudSnow size={16} className="text-cyan-300" />;
    if (code >= 80 && code <= 82) return <CloudRain size={16} className="text-blue-500" />;
    if (code >= 95) return <CloudLightning size={16} className="text-purple-500" />;
    return <Sun size={16} className="text-orange-400" />;
  };

  return (
    <GlowCard>
      <div className="p-6 text-center relative overflow-hidden min-h-[120px] flex flex-col items-center justify-center">
         <div className="absolute top-0 right-0 w-20 h-20 bg-sky-200/50 blur-[40px] rounded-full pointer-events-none"></div>
         
         <div 
           suppressHydrationWarning
           className="text-3xl font-mono font-bold text-gray-900 dark:text-white tracking-widest mb-3 z-10"
         >
           {time 
             ? time.toLocaleTimeString('en-US', {hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit'}) 
             : "00:00:00"
           }
         </div>
         
         <div className="flex items-center justify-center gap-4 text-sm text-gray-500 dark:text-gray-300 font-medium z-10">
            {loading ? (
                <div className="flex items-center gap-2 opacity-50">
                  <Loader2 size={14} className="animate-spin" />
                  <span className="text-xs">定位中...</span>
                </div>
            ) : error ? (
                <span className="text-xs text-red-400">{error}</span>
            ) : weather ? (
                <>
                   <div className="flex items-center gap-1.5 hover:text-sky-500 transition-colors cursor-default">
                     <MapPin size={14} />
                     <span>{weather.city}</span>
                   </div>
                   
                   <div className="flex items-center gap-1.5 hover:text-orange-500 transition-colors cursor-default">
                     {getWeatherIcon(weather.code)}
                     <span>{weather.temp}°C</span>
                   </div>
                </>
            ) : (
                <span className="text-xs text-gray-300">暂无数据</span>
            )}
         </div>
      </div>
    </GlowCard>
  );
}