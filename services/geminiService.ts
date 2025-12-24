
import { GoogleGenAI, Type } from "@google/genai";
import { TriviaQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateChristmasTrivia(): Promise<TriviaQuestion[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate 5 unique, medium-difficulty Christmas trivia questions. Include interesting retro-themed host commentary for each answer.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                minItems: 4,
                maxItems: 4
              },
              answer: { type: Type.INTEGER, description: "Index of the correct answer (0-3)" },
              hostCommentary: { type: Type.STRING }
            },
            required: ["question", "options", "answer", "hostCommentary"]
          }
        }
      }
    });

    const data = JSON.parse(response.text);
    return data;
  } catch (error) {
    console.error("Failed to fetch AI trivia, using fallback.", error);
    return [];
  }
}

export async function generateHostGreeting(userName: string = "Guest"): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Write a short, warm, retro-game-show-host greeting for ${userName} who just entered the Christmas TV experience. Keep it under 20 words.`,
  });
  return response.text.trim();
}
