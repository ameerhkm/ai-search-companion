import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Search Endpoint
app.post("/api/search", async (req, res) => {
  try {
    const { query, history = [] } = req.body;

    if (!query || typeof query !== "string") {
      res.status(400).json({ error: "Query parameter is required" });
      return;
    }

    const ai = getGeminiClient();

    // Map incoming high-level ChatMessage history to Gemini Contents array
    // Each message has role: 'user' | 'model' and parts: [{ text: string }]
    const contents = [...history];

    // Append the latest user query
    contents.push({
      role: "user",
      parts: [{ text: query }],
    });

    // Request Gemini Search Grounding
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: `You are an elite search engine assistant: an expert researcher, summarizer, and curious tutor.
Your goal is to answer the user's query in two ways:
1. Provide a comprehensive, clear, and structured summary of search results. Rely strictly on facts retrieved via Google Search grounding. Use bullet points, bold key terms, and short paragraphs to make it highly scannable and premium.
2. Formulate exactly 3-4 engaging, high-priority follow-up suggestions/questions for deeper exploration.

FORMAT REQUIREMENTS:
Your response must ALWAYS conclude with a suggestions block in this exact format:
<suggestions>
[
  "Deep exploration question or topic 1",
  "Deep exploration question or topic 2",
  "Deep exploration question or topic 3"
]
</suggestions>

Be absolutely sure that ONLY a valid JSON array of strings is inside the <suggestions>...</suggestions> tags. Do not put markdown backticks (\`\`\`json) inside the <suggestions> tags.`,
        tools: [{ googleSearch: {} }],
      },
    });

    let rawText = response.text || "";
    let suggestions: string[] = [];

    // Parse the suggestions block
    const suggestionsRegex = /<suggestions>([\s\S]*?)<\/suggestions>/i;
    const match = rawText.match(suggestionsRegex);
    if (match && match[1]) {
      try {
        suggestions = JSON.parse(match[1].trim());
        // Remove suggestions tag from the display summary text
        rawText = rawText.replace(suggestionsRegex, "").trim();
      } catch (e) {
        console.error("Failed to parse suggestions JSON from response:", e);
        // Fallback: extract lines inside the tag if JSON formatting is slightly off
        const lines = match[1]
          .split("\n")
          .map((l) => l.trim().replace(/^["DynamicSearch'\-,\s\]\[]+|["',\s\]\[]+$/g, ""))
          .filter((l) => l.length > 5);
        suggestions = lines.slice(0, 4);
        rawText = rawText.replace(suggestionsRegex, "").trim();
      }
    }

    // If still empty suggestions, generate programmatic fallbacks based on query
    if (suggestions.length === 0) {
      suggestions = [
        `Historical context of "${query}"`,
        `Advanced concepts and current research on "${query}"`,
        `Real-world applications and impact of "${query}"`,
      ];
    }

    // Extract Grounding Chunks (representing Google Search web indexing hits)
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const chunks = groundingMetadata?.groundingChunks || [];
    const webSearchQueries = groundingMetadata?.webSearchQueries || [query];

    const webResults = chunks
      .map((chunk: any) => {
        if (chunk.web) {
          return {
            title: chunk.web.title || "Web Search Result",
            url: chunk.web.uri,
            snippet: chunk.web.snippet || "",
          };
        }
        return null;
      })
      .filter(Boolean);

    // Keep unique URLs to make search results look uncluttered and premium
    const seenUrls = new Set<string>();
    const uniqueWebResults = webResults.filter((item: any) => {
      if (seenUrls.has(item.url)) return false;
      seenUrls.add(item.url);
      return true;
    });

    // Update dialogue history
    const updatedHistory = [
      ...history,
      { role: "user", parts: [{ text: query }] },
      { role: "model", parts: [{ text: rawText }] },
    ];

    res.json({
      summary: rawText,
      webResults: uniqueWebResults,
      searchQueries: webSearchQueries,
      suggestions,
      chatHistory: updatedHistory,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error("Express API Search Error:", error);
    res.status(500).json({
      error: error.message || "An error occurred while generating search summary",
    });
  }
});

// Configure Vite middleware or serve built public assets
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Search Companion running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
