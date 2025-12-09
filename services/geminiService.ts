import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFlashcards = async (topic: string): Promise<Flashcard[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate exactly 3 distinct "Diss Cards" or "Reality Check Cards" strongly related to the topic: "${topic}".
      
      The goal is to create cards that look like elegant "Values for the year" but are actually biting sarcasm, witty insults, or cold reality checks for someone annoying, rude, or lacking self-awareness.
      
      Constraints:
      1. STRICTLY related to "${topic}". If the topic is a person type (e.g. "Ex-boyfriend", "Kkondae Boss"), target their specific flaws.
      2. If the topic is abstract (e.g., "Delusion"), generate specific nuances of it.
      3. Tone: Elegant, polite but devastating, passive-aggressive, or hilariously direct. "Packaged beautifully, tastes like poison."
      4. Avoid vulgarity. Use high-context irony.
      
      Output Language: Korean (Hangul).
      
      Each card must have:
      1. word: The concept name (Noun, e.g., "눈치", "거울", "침묵", "탈출").
      2. definition: A sharp, witty, cynical definition (1-2 short sentences).
      3. category: A sarcastic category (e.g., "필수 지능", "정신 개조", "사회적 거리두기", "자기 객관화").
      4. emoji: A single relevant emoji (e.g., "🤫", "🪞", "👋").`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              definition: { type: Type.STRING },
              category: { type: Type.STRING },
              emoji: { type: Type.STRING },
            },
            required: ["word", "definition", "category", "emoji"],
          },
        },
      },
    });

    const rawData = JSON.parse(response.text || "[]");

    return rawData.map((item: any, index: number) => ({
      id: crypto.randomUUID(),
      number: index + 1, // Number will be re-indexed in the App component
      word: item.word,
      definition: item.definition,
      category: item.category,
      emoji: item.emoji,
    }));

  } catch (error) {
    console.error("Error generating flashcards:", error);
    throw error;
  }
};

export const generateMascotCard = async (): Promise<Flashcard> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          { 
            text: "A skeptical, unamused, judgmentally staring minimalist vector-style blue horse character for the year 2026. Rolling eyes or looking side-eye. The style should be clean but the expression should be 'I am judging you'. White background. Soft blue tones." 
          },
        ],
      },
    });

    let imageUrl = '';
    
    // Iterate through parts to find the image
    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          imageUrl = `data:${part.inlineData.mimeType};base64,${base64EncodeString}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      throw new Error("No image generated");
    }

    return {
      id: crypto.randomUUID(),
      number: 0, // Special number
      word: "2026 심판관",
      definition: "당신의 양심을 지켜보는 푸른 말의 눈빛.",
      category: "스페셜 에디션",
      emoji: "😒",
      imageUrl: imageUrl
    };

  } catch (error) {
    console.error("Error generating mascot:", error);
    throw error;
  }
};