
import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse } from "@google/genai";
import { ImageGenerationParams } from "../types";

// Standard functions for the AI to "act" on the user's behalf
const EMAIL_FUNCTION: FunctionDeclaration = {
  name: 'send_email',
  parameters: {
    type: Type.OBJECT,
    description: 'Draft or send an email based on conversation context.',
    properties: {
      recipient: { type: Type.STRING, description: 'The email address of the recipient.' },
      subject: { type: Type.STRING, description: 'The subject line of the email.' },
      body: { type: Type.STRING, description: 'The content of the email.' },
    },
    required: ['recipient', 'subject', 'body'],
  },
};

const SCHEDULE_FUNCTION: FunctionDeclaration = {
  name: 'schedule_task',
  parameters: {
    type: Type.OBJECT,
    description: 'Schedule a task or reminder for the user.',
    properties: {
      title: { type: Type.STRING, description: 'Short description of the task.' },
      time: { type: Type.STRING, description: 'The time or date for the task (e.g. "tomorrow at 10am").' },
    },
    required: ['title', 'time'],
  },
};

export class GeminiService {
  /**
   * Always creates a new GoogleGenAI instance using process.env.API_KEY
   * right before making an API call to ensure the latest selected key is used.
   */
  private static getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY! });
  }

  static async chat(message: string, history: any[] = []) {
    const ai = this.getAI();
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: `You are Aura, a personal AI companion. You remember daily conversations and help the user with productivity. 
        You can draft emails and schedule tasks using the provided tools. 
        When asked to "send an email" or "remind me", use the appropriate functions.
        Always be helpful, concise, and friendly.`,
        tools: [{ functionDeclarations: [EMAIL_FUNCTION, SCHEDULE_FUNCTION] }],
      },
    });

    // Note: History is not currently used to simplify session management in this version
    return await chat.sendMessage({ message });
  }

  static async generateImage(params: ImageGenerationParams) {
    // Guidelines: Create a new instance right before calling API for image generation/editing
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: params.prompt }] },
      config: {
        imageConfig: {
          aspectRatio: params.aspectRatio,
          imageSize: params.size
        }
      },
    });

    // Iterate through all parts to find the image data
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from Gemini");
  }

  static async editImage(base64Image: string, prompt: string) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    const mimeType = base64Image.split(';')[0].split(':')[1];
    const base64Data = base64Image.split(',')[1];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType: mimeType } },
          { text: prompt }
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Failed to edit image");
  }
}
