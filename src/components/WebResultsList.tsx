import React from "react";
import { Globe, Search, ArrowUpRight, ExternalLink } from "lucide-react";
import { WebResult } from "../types";

interface WebResultsListProps {
  webResults: WebResult[];
  searchQueries: string[];
  isLoading: boolean;
}

export default function WebResultsList({
  webResults,
  searchQueries,
  isLoading,
}: WebResultsListProps) {
  
  // Helper to extract clean domain name from URL
  const formatDomain = (urlStr: string) => {
    try {
      const url = new URL(urlStr);
      return url.hostname.replace("www.", "");
    } catch {
      return urlStr;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4" id="web-results-loading">
        <div className="flex items-center space-x-2 pb-2 border-b border-zinc-800">
          <Globe className="h-4 w-4 text-blue-400 animate-spin" />
          <h3 className="font-display font-semibold text-xs text-zinc-400 uppercase tracking-widest">
            Retrieving Live Web Index...
          </h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 rounded-xl border border-zinc-800/60 bg-zinc-900/20 animate-pulse space-y-3">
              <div className="h-2.5 w-1/4 bg-zinc-800 rounded" />
              <div className="h-3.5 w-3/4 bg-zinc-800 rounded" />
              <div className="h-2.5 w-5/6 bg-zinc-700/60 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5" id="web-results-container">
      {/* Search Queries Executed */}
      {searchQueries.length > 0 && (
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center space-x-2 text-[10px] font-semibold text-zinc-400 uppercase tracking-widest font-mono">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <span>Search Grounding Queries</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {searchQueries.map((q, idx) => (
              <span
                key={idx}
                className="inline-flex items-center text-xs bg-zinc-800 text-zinc-300 px-2.5 py-1 rounded-lg border border-zinc-700 font-mono font-medium"
              >
                "{q}"
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Web Results List */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 pb-2 border-b border-zinc-800">
          <Globe className="h-4 w-4 text-zinc-400" />
          <h3 className="font-display font-semibold text-xs text-zinc-400 uppercase tracking-widest">
            Web References ({webResults.length})
          </h3>
        </div>

        {webResults.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/20">
            <p className="text-xs text-zinc-500 leading-relaxed font-sans">
              No direct web citation urls were retrieved for this step.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[850px] overflow-y-auto pr-1">
            {webResults.map((result, idx) => (
              <a
                key={idx}
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className="block group bg-zinc-900/40 hover:bg-zinc-900/80 border border-zinc-800 hover:border-zinc-750 p-4 rounded-xl transition-all duration-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between space-x-1 mb-2">
                  <span className="text-[10px] font-mono text-blue-300 bg-blue-950/40 px-20 border border-blue-900/30 py-0.5 rounded-lg font-medium max-w-[200px] truncate">
                    {formatDomain(result.url)}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-200 transition-colors" />
                </div>
                <h4 className="font-sans font-bold text-[15px] text-blue-300 group-hover:text-blue-200 leading-normal mb-1 group-hover:underline">
                  {result.title}
                </h4>
                {result.snippet && (
                  <p className="text-xs text-zinc-400 group-hover:text-zinc-300 line-clamp-3 leading-relaxed mt-1">
                    {result.snippet}
                  </p>
                )}
                <div className="mt-2.5 text-[10px] text-zinc-500 group-hover:text-zinc-400 truncate font-mono">
                  {result.url}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
