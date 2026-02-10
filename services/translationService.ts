import { GoogleGenAI } from "@google/genai";

export async function translateText(text: string, targetLanguage: string = 'English'): Promise<string> {
  if (!text || text.trim() === '') return '';
  
  // Fix: Direct use of process.env.API_KEY as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      // Fix: Use recommended model for basic text tasks
      model: 'gemini-3-flash-preview',
      contents: `Translate the following text to ${targetLanguage}. Return ONLY the translated text, no explanations: "${text}"`,
    });
    return response.text || '';
  } catch (error) {
    console.error('Translation error:', error);
    return 'Translation failed';
  }
}