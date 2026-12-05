import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "ELONI AI" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const prompt = req.body?.prompt;

    if (!apiKey) {
      return res.status(503).json({
        error: "AI service is not configured yet."
      });
    }

    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 12000) {
      return res.status(400).json({
        error: "Please provide a valid prompt (maximum 12,000 characters)."
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt.trim() }]
            }
          ]
        }),
        signal: AbortSignal.timeout(60000)
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", response.status);
      return res.status(502).json({
        error: "The AI provider could not complete the request."
      });
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("");

    if (!text) {
      return res.status(502).json({
        error: "The AI returned an empty response."
      });
    }

    return res.json({ text });
  } catch (error) {
    console.error("AI request failed:", error.message);
    return res.status(500).json({
      error: "Something went wrong while contacting the AI."
    });
  }
});

app.use(express.static(path.join(__dirname, "dist")));

app.get("/{*path}", (_req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ELONI AI server running on port ${PORT}`);
});
