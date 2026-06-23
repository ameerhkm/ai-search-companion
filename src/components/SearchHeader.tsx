import React, { useEffect, useState } from "react";
import { Sparkles, Globe, Clock } from "lucide-react";

export default function SearchHeader() {
  const [timeStr, setTimeStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-zinc-805 bg-[#0f0f0f]/90 backdrop-blur-md sticky top-0 z-40 w-full text-zinc-100" id="search-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-zinc-900 text-blue-400 p-2.5 rounded-xl flex items-center justify-center border border-zinc-800">
            <Sparkles className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight flex items-center">
              <span className="bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent italic font-extrabold pr-0.5">Companion</span>
              <span className="text-zinc-400 font-light">.ai</span>
            </h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">
              Research Interface
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-2 bg-blue-950/40 text-blue-300 px-3 py-1 rounded-full text-xs font-medium border border-blue-900/40">
            <Globe className="h-3.5 w-3.5 animate-pulse text-blue-400" />
            <span>Google Search Grounded</span>
          </div>

          <div className="flex items-center space-x-1.5 text-zinc-400 text-xs bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800 font-mono">
            <Clock className="h-3.5 w-3.5 text-zinc-500" />
            <span>{timeStr}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
