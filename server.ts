import "dotenv/config";
import express from "express";
import fs from "fs/promises";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add it in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      if (attempt < retries && (status === 429 || status === 503 || status === 500)) {
        await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
        continue;
      }
      break;
    }
  }
  throw lastError;
}

app.post("/api/study", async (req, res) => {
  try {
    const rawTopic = typeof req.body?.topic === "string" ? req.body.topic.trim() : "";
    if (!rawTopic) {
      return res.status(400).json({ error: "Please enter an educational topic." });
    }
    if (rawTopic.length > 200) {
      return res
        .status(400)
        .json({ error: "Topic must be 200 characters or fewer." });
    }

    const ai = createGeminiClient();

    const prompt = `
You are a patient, clear tutor creating study notes for a beginner student.
Topic: "${rawTopic}"

Produce a complete study guide following these exact requirements:
1. topicTitle: A clean, properly capitalized title for this topic.
2. explanation: Explain the topic in simple, everyday English using 2 to 3 short, easy-to-read paragraphs (separated by double newlines). Avoid unnecessary jargon, or explain terms gently if needed.
3. summary: Write a concise short summary (2 to 3 sentences).
4. importantPoints: Provide exactly 5 important points to remember. Each item should be a clear, standalone takeaway sentence.
5. mcqs: Create exactly 5 multiple-choice questions to test understanding. Each question must have exactly 4 distinct options, a valid correctIndex (0, 1, 2, or 3), and a short one-sentence explanation of why that answer is correct.
`;

    const response = await generateWithRetry(() =>
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "You are an educational AI Study Assistant. Always respond with accurate, beginner-friendly study content in clean JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topicTitle: {
                type: Type.STRING,
                description: "Clean formatted title of the educational topic.",
              },
              explanation: {
                type: Type.STRING,
                description:
                  "Beginner-friendly explanation in simple English (2-3 short paragraphs).",
              },
              summary: {
                type: Type.STRING,
                description: "A short 2-3 sentence summary.",
              },
              importantPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 5 important takeaway points.",
              },
              mcqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ["question", "options", "correctIndex", "explanation"],
                },
                description: "Exactly 5 multiple-choice questions.",
              },
            },
            required: [
              "topicTitle",
              "explanation",
              "summary",
              "importantPoints",
              "mcqs",
            ],
          },
        },
      })
    );

    const text = (response.text ?? "").trim();
    if (!text) {
      return res
        .status(502)
        .json({ error: "Gemini returned an empty response. Please try again." });
    }

    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to generate study guide.";
    const status =
      typeof err === "object" && err !== null && "status" in err
        ? Number((err as { status?: unknown }).status) || 500
        : 500;
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: message,
    });
  }
});

app.get("/api/project-files", async (_req, res) => {
  try {
    const rootDir = process.cwd();
    const [appPy, requirementsTxt, secretsExample, readmeMd] = await Promise.all([
      fs.readFile(path.join(rootDir, "app.py"), "utf-8"),
      fs.readFile(path.join(rootDir, "requirements.txt"), "utf-8"),
      fs.readFile(
        path.join(rootDir, ".streamlit", "secrets.toml.example"),
        "utf-8"
      ),
      fs.readFile(path.join(rootDir, "README.md"), "utf-8"),
    ]);

    return res.json({
      files: [
        {
          filename: "app.py",
          language: "python",
          description: "Complete Streamlit application using google-genai and st.secrets.",
          content: appPy,
        },
        {
          filename: "requirements.txt",
          language: "text",
          description: "Python dependencies for local setup and Streamlit Community Cloud.",
          content: requirementsTxt,
        },
        {
          filename: ".streamlit/secrets.toml",
          language: "toml",
          description: "Local secrets template (add your Gemini API key here; never commit to GitHub).",
          content: secretsExample,
        },
        {
          filename: "README.md",
          language: "markdown",
          description: "Step-by-step local run and Streamlit Cloud deployment documentation.",
          content: readmeMd,
        },
      ],
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Could not load project files.";
    return res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Study Assistant server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
