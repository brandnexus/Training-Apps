import express from "express";
import path from "node:path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Schema } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in the Settings > Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// Define the structured schema for Customer Journey Map JSON output
const journeySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A short, catchy title for the customer journey."
    },
    description: {
      type: Type.STRING,
      description: "A brief summary of the journey context."
    },
    stages: {
      type: Type.ARRAY,
      description: "The sequential stages of the customer journey (usually 4-6 stages).",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING, description: "Name of the stage (e.g., Awareness, Conversion)." },
          description: { type: Type.STRING, description: "What the user is doing in this stage." },
          touchpoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 2-4 touchpoints (e.g., Website, Email, Sales Rep)."
          },
          emotion: {
            type: Type.STRING,
            enum: ["Excited", "Happy", "Neutral", "Frustrated", "Angry", "Confused"],
            description: "The dominant emotion of the user at this stage."
          },
          painPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 1-2 potential problems or frustrations."
          },
          opportunities: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 1-2 strategic improvements or opportunities to fix pain points."
          }
        },
        required: ["id", "name", "description", "touchpoints", "emotion", "painPoints", "opportunities"]
      }
    }
  },
  required: ["title", "description", "stages"]
};

// API Endpoint to safely generate the Journey Map using Gemini 3.5 Flash
app.post("/api/generate-journey", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "A valid prompt string is required." });
      return;
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Create a detailed Customer Journey Map based on the following description: "${prompt}". 
              
              Break it down into logical sequential stages. 
              For each stage, identify the touchpoints, the customer's likely emotion (must be one of: Excited, Happy, Neutral, Frustrated, Angry, Confused), pain points, and critically, propose specific improvements (opportunities) to enhance the experience.
              Ensure the output is strictly JSON following the defined schema.`
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: journeySchema,
        temperature: 0.4,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response generated from the model.");
    }

    const data = JSON.parse(text);

    // Fallback: Ensure stages have valid ids
    if (data && Array.isArray(data.stages)) {
      data.stages = data.stages.map((stage: any, index: number) => ({
        ...stage,
        id: stage.id || `stage-${index}`
      }));
    }

    res.json(data);
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ 
      error: error.message || "An unexpected error occurred while generating the journey map." 
    });
  }
});

// Configure Vite middleware or serve static built files
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

setupVite();
