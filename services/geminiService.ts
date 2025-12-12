import { GoogleGenAI, Type } from "@google/genai";

export const generateRelatedKeywords = async (
  apiKey: string,
  topic: string
): Promise<string[]> => {
  if (!apiKey) throw new Error("Gemini API Key is required");

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a list of 10 specific, searchable YouTube keywords or phrases related to: "${topic}". 
      Focus on topics that might be "underground" or "viral" niches (e.g., "storytime", "update", "caught"). 
      Return ONLY the JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING
            }
        }
      }
    });

    const jsonStr = response.text;
    if (!jsonStr) return [];
    
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw new Error("Failed to generate keywords via Gemini.");
  }
};