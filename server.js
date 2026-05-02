const path = require("path");
const express = require("express");
require("dotenv").config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "";
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || "set TWILIO_PHONE_NUMBER in .env";
const FALLBACK_MODELS = [
  "claude-3-5-sonnet-latest",
  "claude-3-5-haiku-latest",
  "claude-3-haiku-20240307",
  "claude-3-sonnet-20240229",
];
const MODEL_PREFERENCE_HINTS = ["haiku", "sonnet", "opus", "claude"];

app.use(express.json({ limit: "512kb" }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(__dirname));

let latestSmsMessage = null;

function sanitizeKeyword(keyword) {
  return String(keyword || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .trim();
}

function chooseMappedKeywordFromText(text) {
  const normalized = String(text || "").toLowerCase();
  const mapping = [
    { keyword: "family", cues: ["family", "parent", "mother", "father", "home", "child"] },
    { keyword: "friend", cues: ["friend", "friends", "team", "together", "conversation"] },
    { keyword: "work", cues: ["work", "workflow", "project", "recruiting", "career", "job", "task"] },
    { keyword: "technology", cues: ["technology", "tool", "software", "model", "models", "ai", "system"] },
    { keyword: "design", cues: ["design", "interaction", "creative", "agency", "autonomy", "collaborative"] },
    { keyword: "chat", cues: ["chat", "message", "conversation", "talk"] },
    { keyword: "travel", cues: ["travel", "trip", "flight", "airport"] },
    { keyword: "health", cues: ["health", "wellness", "exercise", "clinic"] },
  ];

  for (const entry of mapping) {
    if (entry.cues.some((cue) => normalized.includes(cue))) {
      return entry.keyword;
    }
  }
  return "work";
}

async function getKeywordFromLLM(text, avoidKeywords = []) {
  if (!ANTHROPIC_API_KEY) {
    throw new Error("Missing ANTHROPIC_API_KEY");
  }

  const modelQueue = [ANTHROPIC_MODEL, ...FALLBACK_MODELS].filter(Boolean);
  const discoveredModels = [];
  try {
    const modelsResponse = await fetch("https://api.anthropic.com/v1/models", {
      method: "GET",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
    });
    if (modelsResponse.ok) {
      const modelsJson = await modelsResponse.json();
      const ids = (modelsJson?.data || [])
        .map((entry) => String(entry?.id || "").trim())
        .filter(Boolean);
      // Prefer smaller/faster models first when available.
      ids.sort((a, b) => {
        const rankA = MODEL_PREFERENCE_HINTS.findIndex((hint) => a.includes(hint));
        const rankB = MODEL_PREFERENCE_HINTS.findIndex((hint) => b.includes(hint));
        const safeA = rankA === -1 ? 999 : rankA;
        const safeB = rankB === -1 ? 999 : rankB;
        if (safeA !== safeB) {
          return safeA - safeB;
        }
        return a.localeCompare(b);
      });
      discoveredModels.push(...ids);
    }
  } catch (_error) {
    // Ignore discovery failures and continue with fallback list.
  }

  const uniqueModels = [...new Set([...modelQueue, ...discoveredModels])];
  let lastError = "Unknown LLM error";

  for (const model of uniqueModels) {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 16,
        system:
          "You extract one single keyword for ASCII art search. Return only one lowercase word, no punctuation.",
        messages: [
          {
            role: "user",
            content:
              `Text:\n${text}\n\n` +
              `Pick exactly one keyword for searching asciiart.website. ` +
              `Avoid these keywords: ${avoidKeywords.length ? avoidKeywords.join(", ") : "none"}. ` +
              `Prefer concrete visual nouns closely tied to the message (objects, themes, actions).`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      const trimmed = body.slice(0, 220);
      if (response.status === 404) {
        lastError = `Model not available (${model})`;
        continue;
      }
      throw new Error(`LLM request failed (${response.status}) [${model}]: ${trimmed}`);
    }

    const json = await response.json();
    const raw = json?.content?.[0]?.text || "";
    const keyword = sanitizeKeyword(raw.split(/\s+/)[0]);
    if (keyword) {
      return keyword;
    }
    lastError = `LLM returned empty keyword (${model})`;
  }

  throw new Error(`LLM unavailable. ${lastError}. Tried: ${uniqueModels.join(", ")}`);
}

app.post("/api/keyword", async (req, res) => {
  try {
    const text = String(req.body?.text || "").slice(0, 4000);
    const avoidKeywords = Array.isArray(req.body?.avoid_keywords)
      ? req.body.avoid_keywords.map((entry) => sanitizeKeyword(entry)).filter(Boolean)
      : [];
    if (!text.trim()) {
      return res.status(400).json({ error: "Text is required" });
    }

    let keyword = await getKeywordFromLLM(text, avoidKeywords);
    if (!keyword || avoidKeywords.includes(keyword)) {
      const mapped = sanitizeKeyword(chooseMappedKeywordFromText(text));
      keyword = mapped && !avoidKeywords.includes(mapped) ? mapped : keyword;
    }
    if (!keyword) {
      return res.status(500).json({ error: "Keyword extraction returned empty keyword" });
    }
    return res.json({ keyword, source: "llm" });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Keyword extraction failed" });
  }
});

app.get("/api/latest-message", (_req, res) => {
  return res.json({
    phone_number: TWILIO_PHONE_NUMBER,
    message: latestSmsMessage,
  });
});

app.post("/webhooks/incoming-sms", (req, res) => {
  const rawText = String(req.body?.Body || "").trim();
  latestSmsMessage = {
    from_number: String(req.body?.From || ""),
    received_at: new Date().toISOString(),
    raw_text: rawText,
    twilio_sid: String(req.body?.MessageSid || ""),
    num_media: Number(req.body?.NumMedia || 0),
  };
  res.type("text/xml");
  return res.send('<?xml version="1.0" encoding="UTF-8"?><Response></Response>');
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ASCII app listening on port ${PORT}`);
});
