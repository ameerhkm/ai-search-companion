import React from "react";
import { Compass, Sparkles, ArrowRight } from "lucide-react";

interface SuggestionsListProps {
  suggestions: string[];
  onSuggestionClick: (suggestion: string) => void;
  isLoading: boolean;
}

export default function SuggestionsList({
  suggestions,
  onSuggestionClick,
  isLoading,
}: SuggestionsListProps) {
  
  if (isLoading) {
    return (
      <div className="space-y-4" id="suggestions-loading">
        <div className="flex items-center space-x-2 pb-1">
          <Compass className="h-4 w-4 text-blue-400 animate-spin" />
          <h3 className="font-display font-semibold text-xs text-zinc-400 uppercase tracking-widest">
            Curating Exploration Path...
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-zinc-900/40 border border-zinc-800/60 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 bg-zinc-900/30 p-5 border border-zinc-800/80 rounded-2xl" id="suggestions-box">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="bg-indigo-950/60 border border-indigo-500/20 text-indigo-400 p-1.5 rounded-lg flex items-center justify-center">
            <Compass className="h-4 w-4" />
          </div>
          <h3 className="font-display font-bold text-sm text-zinc-100">
            Deep Dive Exploration Suggestion
          </h3>
        </div>
        <span className="text-[10px] uppercase font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full font-semibold tracking-wider border border-indigo-500/20">
          AI Guided
        </span>
      </div>

      <p className="text-xs text-zinc-400 leading-relaxed">
        Click any suggestion below to launch a targeted follow-up search that builds on your current session:
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {suggestions.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onSuggestionClick(item)}
            className="w-full text-left bg-zinc-900/50 hover:bg-zinc-800/80 border border-zinc-800 hover:border-zinc-700 p-4 rounded-xl flex items-center justify-between group transition-all duration-200 text-zinc-200 cursor-pointer text-xs font-semibold leading-relaxed"
          >
            <span className="line-clamp-2 pr-2 leading-relaxed">{item}</span>
            <ArrowRight className="h-4 w-4 flex-shrink-0 text-zinc-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
          </button>
        ))}
      </div>
    </div>
  );
}
