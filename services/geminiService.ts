
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { ChatMessage } from "../types";
import { SYSTEM_PROMPT } from "../constants";

export class GeminiService {
  private ai: GoogleGenAI;
  private chat: Chat;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    this.chat = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });
  }

  async sendMessage(message: string): Promise<string> {
    try {
      const response: GenerateContentResponse = await this.chat.sendMessage({ message });
      return response.text || "Sensei is a bit quiet today... Try again!";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "The Ninja Temple's signal is weak. Check your internet or API key!";
    }
  }

  getChatHistory(): ChatMessage[] {
    // Note: The SDK manages internal history, but for UI we might track it externally.
    return [];
  }
}

export const gemini = new GeminiService();
