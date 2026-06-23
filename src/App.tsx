import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import {
  Search,
  Sparkles,
  ArrowRight,
  RefreshCw,
  X,
  History,
  Trash2,
  ChevronRight,
  BookOpen,
  MessageSquare,
  AlertTriangle,
  Flame,
  Globe
} from "lucide-react";
import SearchHeader from "./components/SearchHeader";
import WebResultsList from "./components/WebResultsList";
import SuggestionsList from "./components/SuggestionsList";
import { ChatMessage, WebResult, SearchHistoryItem, SearchResponse } from "./types";

const QUICK_TOPICS = [
  "JWST recent space discoveries",
  "EU vs US AI Act differences 2026",
  "Latest updates on room temperature superconductivity",
  "Quantum computing commercial applications",
];

export default function App() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [refiningText, setRefiningText] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  
  // Search state response details
  const [summary, setSummary] = useState("");
  const [webResults, setWebResults] = useState<WebResult[]>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Search History List Saved in localStorage
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load search history from local storage
    const stored = localStorage.getItem("search_history_items");
    if (stored) {
      try {
        setSearchHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored search history items", e);
      }
    }
  }, []);

  const saveToHistory = (q: string) => {
    const updated = [
      { query: q, timestamp: new Date().toISOString() },
      ...searchHistory.filter((item) => item.query.toLowerCase() !== q.toLowerCase()),
    ].slice(0, 15); // limit to 15 recent items
    setSearchHistory(updated);
    localStorage.setItem("search_history_items", JSON.stringify(updated));
  };

  const removeFromHistory = (q: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = searchHistory.filter((item) => item.query !== q);
    setSearchHistory(updated);
    localStorage.setItem("search_history_items", JSON.stringify(updated));
  };

  const clearAllHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("search_history_items");
  };

  const handleSearch = async (searchQuery: string, appendHistory = false) => {
    if (!searchQuery.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    if (!appendHistory) {
      setActiveQuery(searchQuery);
      setSummary("");
      setWebResults([]);
      setSearchQueries([]);
      setSuggestions([]);
      setChatHistory([]);
    } else {
      setIsRefining(true);
    }

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: searchQuery,
          history: appendHistory ? chatHistory : [],
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server returned error status ${response.status}`);
      }

      const data: SearchResponse = await response.json();
      setSummary(data.summary);
      setWebResults(data.webResults);
      setSearchQueries(data.searchQueries);
      setSuggestions(data.suggestions);
      setChatHistory(data.chatHistory);
      
      saveToHistory(appendHistory ? activeQuery : searchQuery);
      if (appendHistory && bottomRef.current) {
        setTimeout(() => {
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 150);
      }
    } catch (e: any) {
      console.error("Search fetch failed:", e);
      setError(e.message || "Failed to contact research server. Please check that host is online and GEMINI_API_KEY is configured correctly under Settings.");
    } finally {
      setIsLoading(false);
      setIsRefining(false);
      setQuery("");
      setRefiningText("");
    }
  };

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refiningText.trim()) return;
    handleSearch(refiningText, true);
  };

  const handleSuggestionClick = (suggestedTopic: string) => {
    // If we have an active session, let's treat it as a continuous dialogue step to explore more deeply!
    if (chatHistory.length > 0) {
      handleSearch(suggestedTopic, true);
    } else {
      setQuery(suggestedTopic);
      handleSearch(suggestedTopic, false);
    }
  };

  const handleReset = () => {
    setQuery("");
    setActiveQuery("");
    setSummary("");
    setWebResults([]);
    setSearchQueries([]);
    setSuggestions([]);
    setChatHistory([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col text-zinc-100 selection:bg-indigo-500 selection:text-white font-sans" id="app-root">
      {/* Header */}
      <SearchHeader />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col relative" id="main-content-layout">
        
        {/* Recent Searches Sidebar Overlay */}
        <AnimatePresence>
          {showHistory && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowHistory(false)}
                className="fixed inset-0 bg-black/80 z-40 backdrop-blur-xs"
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-[#0f0f0f] shadow-2xl z-50 p-6 flex flex-col border-l border-zinc-800 text-zinc-200"
              >
                <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <History className="h-5 w-5 text-zinc-400" />
                    <h3 className="font-display font-semibold text-lg text-zinc-100">
                      Search History
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2">
                  {searchHistory.length === 0 ? (
                    <div className="text-center py-12 text-zinc-500">
                      <p className="text-sm">Your search history is empty.</p>
                      <p className="text-xs mt-1">Queries you perform will appear here.</p>
                    </div>
                  ) : (
                    searchHistory.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          handleSearch(item.query, false);
                          setShowHistory(false);
                        }}
                        className="group flex items-center justify-between p-3.5 rounded-xl border border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/40 cursor-pointer transition-all duration-150"
                      >
                        <div className="flex flex-col pr-2 min-w-0">
                          <span className="text-xs font-semibold text-zinc-300 truncate max-w-[200px] group-hover:text-zinc-100">
                            {item.query}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-mono mt-1">
                            {new Date(item.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <button
                          onClick={(e) => removeFromHistory(item.query, e)}
                          className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-950/40 text-zinc-500 hover:text-red-400 transition-all cursor-pointer"
                          title="Delete from history"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {searchHistory.length > 0 && (
                  <button
                    onClick={clearAllHistory}
                    className="w-full mt-4 flex items-center justify-center space-x-1.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 hover:text-red-350 py-2.5 rounded-xl text-xs font-semibold transition-colors border border-red-900/30 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Clear All History</span>
                  </button>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Global Error Notification */}
        {error && (
          <div className="mb-6 bg-red-950/20 border border-red-900/50 rounded-2xl p-4 flex items-start space-x-3.5 shadow-xl text-red-200" id="error-banner">
            <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 space-y-1">
              <h4 className="font-semibold text-sm">Research Execution Failed</h4>
              <p className="text-xs leading-relaxed opacity-90">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="p-1 hover:bg-red-900/35 rounded-lg text-red-400 transition-all flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* LANDING PAGE STATE: No active query run yet */}
        <AnimatePresence mode="wait">
          {!activeQuery ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex-1 flex flex-col justify-center items-center py-12 max-w-2xl mx-auto w-full space-y-8"
              id="landing-view"
            >
              <div className="text-center space-y-3">
                <div className="inline-flex items-center space-x-2 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-4 py-1.5 rounded-full text-xs font-semibold font-mono tracking-widest shadow-xs mb-3">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
                  <span>AI SEARCH MULTI-TURN WORKSPACE</span>
                </div>
                <h2 className="font-display font-extrabold text-4xl sm:text-5xl text-zinc-100 tracking-tight leading-none leading-tight">
                  Search Grounded AI Companion.
                </h2>
                <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
                  Enter any topic. Get direct summaries, source citations, and guided pathways to explore the concepts deeper.
                </p>
              </div>

              {/* Main Landing Search Box */}
              <div className="w-full space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSearch(query, false);
                  }}
                  className="relative flex items-center bg-zinc-900 border border-zinc-800 focus-within:border-zinc-700 focus-within:ring-2 focus-within:ring-blue-500/30 rounded-2xl p-2.5 shadow-xl transition-all"
                >
                  <Search className="h-5 w-5 text-zinc-400 ml-3 flex-shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask anything (e.g., solid-state battery tech, room temperature supercon...)"
                    className="w-full bg-transparent focus:outline-none px-3 py-2 text-zinc-100 text-sm sm:text-base font-sans placeholder-zinc-500"
                    disabled={isLoading}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded-lg mr-1.5 transition-all"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading || !query.trim()}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white disabled:text-zinc-500 px-5.5 py-3.5 rounded-xl font-semibold text-xs uppercase tracking-widest flex items-center space-x-1.5 transition-colors cursor-pointer"
                  >
                    <span>Analyze</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>

                <div className="flex items-center justify-between px-2 text-xs text-zinc-500">
                  <button
                    type="button"
                    onClick={() => setShowHistory(true)}
                    className="flex items-center space-x-1 hover:text-zinc-300 transition-colors font-semibold cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5" />
                    <span>View Search History ({searchHistory.length})</span>
                  </button>
                  <span>Double-sided real time indexing</span>
                </div>
              </div>

              {/* Quick Topics Grid */}
              <div className="w-full space-y-3 pt-4">
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-zinc-500 uppercase tracking-widest font-mono">
                  <Flame className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
                  <span>Recommended Exploration Topics</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-35">
                  {QUICK_TOPICS.map((topic, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setQuery(topic);
                        handleSearch(topic, false);
                      }}
                      className="p-4 rounded-xl border border-zinc-800/80 hover:border-zinc-700 bg-zinc-900/45 hover:bg-zinc-900/80 text-left transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-zinc-300 group-hover:text-zinc-100 leading-snug line-clamp-1 pr-2">
                        {topic}
                      </span>
                      <ChevronRight className="h-4 w-4 text-zinc-500 group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            
            /* ACTIVE RESULTS STATE */
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col space-y-6"
              id="results-view"
            >
              {/* Reset & Quick Navigation Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0f0f0f] border border-zinc-800/80 p-4 rounded-2xl shadow-md">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div className="bg-blue-500/10 text-blue-300 border border-blue-500/20 px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold tracking-widest">
                    Analyzing
                  </div>
                  <h2 className="font-display font-semibold text-sm sm:text-base text-zinc-100 truncate">
                    {activeQuery}
                  </h2>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowHistory(true)}
                    className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 px-3.5 py-2 rounded-lg text-xs font-semibold border border-zinc-800 transition-colors cursor-pointer"
                  >
                    <History className="h-3.5 w-3.5 text-zinc-400" />
                    <span className="hidden sm:inline">Recent</span>
                  </button>
                  
                  <button
                    onClick={() => handleSearch(activeQuery, false)}
                    className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 px-3.5 py-2 rounded-lg text-xs font-semibold border border-zinc-800 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-zinc-400" />
                    <span className="hidden sm:inline">Refresh</span>
                  </button>

                  <button
                    onClick={handleReset}
                    className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>New Search</span>
                  </button>
                </div>
              </div>

              {/* Master Split Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
                
                {/* LEFT COLUMN: Summary & Deep Exploration (Content Pane) */}
                <div className="lg:col-span-8 flex flex-col space-y-6">
                  
                  {/* Real-time Summary Card */}
                  <div className="bg-[#0f0f0f] border border-zinc-800/80 rounded-2xl shadow-xl overflow-hidden flex flex-col">
                    <div className="bg-[#141414] border-b border-zinc-800 text-zinc-100 px-6 py-4 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                        <h3 className="font-display font-bold text-xs uppercase tracking-widest text-zinc-300">
                          Real-time AI Synthesis Document
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400 bg-zinc-800 border border-zinc-750 px-2 py-0.5 rounded">
                        Gemini 3.5 Flash
                      </span>
                    </div>

                    <div className="p-6 sm:p-8 flex-1 min-h-[250px] relative">
                      {isLoading && !isRefining ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0a]/90 z-20 space-y-4">
                          <RefreshCw className="h-10 w-10 text-indigo-500 animate-spin" />
                          <div className="text-center space-y-1">
                            <p className="font-display font-medium text-sm text-zinc-200">
                              Synthesizing Grounded Search Summary...
                            </p>
                            <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
                              Querying indexes, comparing citations, and formulating suggestions.
                            </p>
                          </div>
                        </div>
                      ) : null}

                      {!summary && !isLoading ? (
                        <div className="text-center py-12 text-zinc-500">
                          <BookOpen className="h-12 w-12 mx-auto text-zinc-600 mb-3" />
                          <p className="text-sm">No analysis has been synthesized yet.</p>
                        </div>
                      ) : (
                        <div className="markdown-body select-text">
                          <Markdown>{summary}</Markdown>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Deep Dive Suggestions List */}
                  <SuggestionsList
                    suggestions={suggestions}
                    onSuggestionClick={handleSuggestionClick}
                    isLoading={isLoading && !isRefining}
                  />

                  {/* Multi-turn Chat / Follow-up Dialogue */}
                  <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-indigo-400" />
                      <h3 className="font-display font-semibold text-sm text-zinc-200">
                        Ask a Follow-Up / Refine This Topic
                      </h3>
                    </div>

                    {/* Dialogue History snippet */}
                    {chatHistory.length > 2 && (
                      <div className="max-h-[160px] overflow-y-auto space-y-2 bg-zinc-950/65 border border-zinc-850 p-3.5 rounded-xl text-xs">
                        {chatHistory.slice(0, -2).map((item, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="font-semibold text-zinc-400">
                              {item.role === "user" ? "User request:" : "Companion:"}
                            </div>
                            <p className="text-zinc-300 line-clamp-3 italic">
                              {item.parts[0]?.text?.replace(/<suggestions>[\s\S]*?<\/suggestions>/i, "").trim()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form onSubmit={handleRefineSubmit} className="flex gap-2">
                      <input
                        type="text"
                        value={refiningText}
                        onChange={(e) => setRefiningText(e.target.value)}
                        placeholder={`Ask for clarifications or related details...`}
                        disabled={isLoading}
                        className="flex-1 text-sm bg-zinc-900/60 border border-zinc-800 focus:border-zinc-700 focus:outline-none px-4 py-3 rounded-xl focus:bg-zinc-900 text-zinc-100 placeholder-zinc-500"
                      />
                      <button
                        type="submit"
                        disabled={isLoading || !refiningText.trim()}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white disabled:text-zinc-500 px-5 rounded-xl font-semibold text-xs uppercase tracking-widest flex items-center justify-center space-x-1 cursor-pointer transition-colors"
                      >
                        {isRefining ? (
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <>
                            <span>Ask</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </form>
                  </div>

                  <div ref={bottomRef} />
                </div>

                {/* RIGHT COLUMN: Web References & Index Matches */}
                <div className="lg:col-span-4 bg-[#0f0f0f] border border-zinc-800/80 rounded-2xl shadow-md p-5 h-fit">
                  <WebResultsList
                    webResults={webResults}
                    searchQueries={searchQueries}
                    isLoading={isLoading && !isRefining}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="bg-[#0f0f0f] border-t border-zinc-805 text-zinc-500 py-6 mt-12 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-medium text-zinc-400">
            AI Search Companion Portal &copy; 2026. Made with Google AI Studio and Gemini 3.5.
          </p>
          <div className="flex items-center justify-center space-x-1">
            <span className="inline-block h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="font-mono text-[10px] text-zinc-500">Index connection: LOCALHOST DIRECT SERVICE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
