import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getStudyAdvice(mood: string, subject: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `I am a Loyola student feeling ${mood} while studying ${subject}. Give me 3 short, actionable tips to reduce my stress and stay productive. Keep it encouraging and mention something about Loyola (like the lakefront or the library).`,
      config: {
        systemInstruction: "You are a supportive academic coach at Loyola University Chicago. Your tone is calm, empathetic, and encouraging.",
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching study advice:", error);
    return "Take a deep breath. You've got this, Rambler! Try focusing on one small task at a time.";
  }
}
