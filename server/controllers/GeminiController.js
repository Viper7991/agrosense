import { GoogleGenerativeAI } from "@google/generative-ai";

const FREE_MODEL_NAME = process.env.GEMINI_MODEL || "gemini-3-flash-preview";

const parseGeminiJson = (text) => {
  if (!text || typeof text !== "string") return null;

  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
};

const buildPrompt = (history = [], message = "") => {
  const recentHistory = history
    .slice(-10)
    .map((item) => {
      const role = item?.role === "user" ? "User" : "Assistant";
      const text = (item?.text || "").trim();
      return text ? `${role}: ${text}` : "";
    })
    .filter(Boolean)
    .join("\n");

  return [
    "You are Agrosense AI, a helpful and concise farming assistant.",
    "Prioritize practical advice for crops, soil, irrigation, weather, and pests.",
    recentHistory ? `Conversation so far:\n${recentHistory}` : "",
    `User: ${message.trim()}`,
    "Assistant:",
  ]
    .filter(Boolean)
    .join("\n\n");
};

export const chatWithGemini = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ msg: "Message is required." });
    }

    if (!process.env.GEMINI_API) {
      return res.status(500).json({
        msg: "GEMINI_API is missing in server .env configuration.",
      });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API);
    const model = genAI.getGenerativeModel({ model: FREE_MODEL_NAME });
    const prompt = buildPrompt(history, message);

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 700,
      },
    });

    const responseText = result?.response?.text?.() || "";

    if (!responseText.trim()) {
      return res.status(502).json({
        msg: "Gemini returned an empty response.",
      });
    }

    return res.status(200).json({ response: responseText, model: FREE_MODEL_NAME });
  } catch (error) {
    console.error("Gemini chat error:", error);
    return res.status(500).json({
      msg: "Failed to generate Gemini response.",
      error: error?.message || "Unknown error",
    });
  }
};

export const analyzeSoilHealthWithGemini = async (req, res) => {
  try {
    const { soilData = {}, cropName = "", location = "" } = req.body;

    const pH = Number(soilData?.pH);
    const nitrogen = Number(soilData?.nitrogen);
    const phosphorus = Number(soilData?.phosphorus);
    const potassium = Number(soilData?.potassium);

    const hasValidNumbers = [pH, nitrogen, phosphorus, potassium].every(
      (value) => Number.isFinite(value)
    );

    if (!hasValidNumbers) {
      return res.status(400).json({
        msg: "Invalid soil data. pH, nitrogen, phosphorus, and potassium are required as numbers.",
      });
    }

    if (!process.env.GEMINI_API) {
      return res.status(500).json({
        msg: "GEMINI_API is missing in server .env configuration.",
      });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API);
    const model = genAI.getGenerativeModel({ model: FREE_MODEL_NAME });

    const prompt = [
      "You are Agrosense AI, an expert agronomy assistant.",
      "Analyze the provided soil test values and assess soil health.",
      "Provide practical recommendations for farmers.",
      "Always include references from credible sources only (FAO, USDA, ICAR, university extensions, peer-reviewed sources).",
      "Return ONLY valid JSON with this exact schema:",
      '{"soilHealthSummary":"string","nutrientAssessment":{"pH":"string","nitrogen":"string","phosphorus":"string","potassium":"string"},"recommendations":["string"],"references":[{"title":"string","url":"https://..."}]}',
      `Soil values: pH=${pH}, nitrogen_ppm=${nitrogen}, phosphorus_ppm=${phosphorus}, potassium_ppm=${potassium}`,
      cropName ? `Target crop: ${cropName}` : "",
      location ? `Location context: ${location}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 900,
      },
    });

    const responseText = result?.response?.text?.() || "";
    if (!responseText.trim()) {
      return res.status(502).json({ msg: "Gemini returned an empty soil analysis response." });
    }

    const parsed = parseGeminiJson(responseText);
    if (!parsed) {
      const urls = [...new Set((responseText.match(/https?:\/\/[^\s)]+/g) || []))].slice(0, 8);
      return res.status(200).json({
        analysis: {
          soilHealthSummary: responseText,
          nutrientAssessment: {
            pH: "See summary",
            nitrogen: "See summary",
            phosphorus: "See summary",
            potassium: "See summary",
          },
          recommendations: [],
          references: urls.map((url) => ({ title: "Reference", url })),
        },
        model: FREE_MODEL_NAME,
      });
    }

    const analysis = {
      soilHealthSummary: parsed?.soilHealthSummary || "No summary returned.",
      nutrientAssessment: {
        pH: parsed?.nutrientAssessment?.pH || "Not provided",
        nitrogen: parsed?.nutrientAssessment?.nitrogen || "Not provided",
        phosphorus: parsed?.nutrientAssessment?.phosphorus || "Not provided",
        potassium: parsed?.nutrientAssessment?.potassium || "Not provided",
      },
      recommendations: Array.isArray(parsed?.recommendations) ? parsed.recommendations : [],
      references: Array.isArray(parsed?.references)
        ? parsed.references
            .filter((item) => item?.url && /^https?:\/\//i.test(item.url))
            .slice(0, 8)
            .map((item) => ({ title: item?.title || "Reference", url: item.url }))
        : [],
    };

    return res.status(200).json({ analysis, model: FREE_MODEL_NAME });
  } catch (error) {
    console.error("Gemini soil analysis error:", error);
    return res.status(500).json({
      msg: "Failed to generate Gemini soil analysis.",
      error: error?.message || "Unknown error",
    });
  }
};
