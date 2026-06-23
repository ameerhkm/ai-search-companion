export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface WebResult {
  title: string;
  url: string;
  snippet?: string;
}

export interface SearchResponse {
  summary: string;
  webResults: WebResult[];
  searchQueries: string[];
  suggestions: string[];
  chatHistory: ChatMessage[];
  timestamp: string;
}

export interface SearchHistoryItem {
  query: string;
  timestamp: string;
}
