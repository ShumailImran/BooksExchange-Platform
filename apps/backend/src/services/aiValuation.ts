import { GoogleGenerativeAI } from "@google/generative-ai";
import { ENV } from "../config/env";
import type { BookCondition } from "@booksexchange/shared";

const getGenAI = (): GoogleGenerativeAI | null => {
  const apiKey = process.env.GEMINI_API_KEY || ENV.GEMINI_API_KEY;
  return apiKey ? new GoogleGenerativeAI(apiKey) : null;
};

export interface ValuationResult {
  suggestedPoints: number;
  reasoning: string;
  rarityScore: "Common" | "Uncommon" | "Rare" | "Collectible";
  confidence: number;
}

const CONDITION_MULTIPLIER: Record<BookCondition, number> = {
  "New": 1.5,
  "Like New": 1.3,
  "Good": 1.0,
  "Fair": 0.8,
  "Poor": 0.5,
};

/**
 * Assess a fair point value for a book using Google Gemini AI,
 * falling back to heuristic calculation if API key is missing or call fails.
 */
export async function assessBookValue(params: {
  title: string;
  author: string;
  condition: BookCondition;
  description: string;
  genre?: string[];
  publishedYear?: number;
}): Promise<ValuationResult> {
  // Base heuristic calculation
  const basePoints = 25;
  const conditionFactor = CONDITION_MULTIPLIER[params.condition] || 1.0;
  const yearBonus = params.publishedYear && params.publishedYear < 1980 ? 10 : 0;
  const fallbackPoints = Math.round((basePoints + yearBonus) * conditionFactor);

  const genAI = getGenAI();
  if (!genAI) {
    return {
      suggestedPoints: Math.max(10, Math.min(100, fallbackPoints)),
      reasoning: `Rule-based evaluation based on condition (${params.condition}) and genre demand.`,
      rarityScore: fallbackPoints > 35 ? "Rare" : "Common",
      confidence: 0.8,
    };
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });
    const prompt = `You are an expert literary appraiser and book valuation engine for a book swapping network.
Evaluate the fair exchange point value (range: 10 to 100 points) for this book.

Title: ${params.title}
Author: ${params.author}
Condition: ${params.condition}
Genres: ${params.genre?.join(", ") || "General"}
Description: ${params.description}

Respond ONLY with valid raw JSON (no markdown formatting, no code blocks):
{
  "suggestedPoints": <number between 10 and 100>,
  "reasoning": "<short concise justification>",
  "rarityScore": "<Common | Uncommon | Rare | Collectible>",
  "confidence": <number between 0 and 1>
}`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim().replace(/```json|```/g, "");
    const parsed = JSON.parse(rawText);

    return {
      suggestedPoints: Math.max(10, Math.min(100, Number(parsed.suggestedPoints) || fallbackPoints)),
      reasoning: parsed.reasoning || "AI assessment based on market demand and condition.",
      rarityScore: parsed.rarityScore || "Common",
      confidence: Number(parsed.confidence) || 0.9,
    };
  } catch (error) {
    console.warn("[AI Valuation] Falling back to heuristic assessment due to AI API response issue:", error);
    return {
      suggestedPoints: Math.max(10, Math.min(100, fallbackPoints)),
      reasoning: `Valuation computed using condition matrix (${params.condition}).`,
      rarityScore: "Common",
      confidence: 0.75,
    };
  }
}
