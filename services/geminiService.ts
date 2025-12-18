
import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from "../types";

// Always initialize the client with the apiKey named parameter using process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIResponse = async (history: ChatMessage[], prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      // Using 'gemini-3-flash-preview' for standard text and Q&A tasks.
      model: 'gemini-3-flash-preview',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: "You are the 'Ultra Pro Study Assistant'. Your goal is to help students understand difficult exam topics. Be encouraging, clear, and professional. Use formatting like bold text or lists for readability.",
        temperature: 0.7,
      }
    });
    // Access the .text property directly to retrieve the generated message content.
    return response.text || "I'm sorry, I couldn't generate a response right now.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Something went wrong with the AI service. Please check your connectivity.";
  }
};
