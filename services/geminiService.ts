import { GoogleGenAI, Type } from "@google/genai";
import { PromptParts } from "../types";

// Initialize Gemini Client
// CRITICAL: The API key must be available in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Translates text to English using Gemini.
 */
export const translateText = async (text: string): Promise<string> => {
  if (!text.trim()) return "";
  
  const model = "gemini-2.5-flash";
  const systemInstruction = "You are a professional translator. Translate the following text into English. If it is already in English, return it exactly as is. Return ONLY the translated text without quotes or explanations.";
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: text,
      config: {
        systemInstruction,
      },
    });
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Translation error:", error);
    return text;
  }
};

/**
 * Enhances or auto-completes the prompt parts using Gemini text model.
 */
export const enhancePromptParts = async (currentParts: PromptParts): Promise<PromptParts> => {
  const model = "gemini-2.5-flash";
  
  const systemInstruction = `
    You are an expert AI Art Prompt Engineer. Your goal is to help users construct the perfect prompt using a 5-step formula.
    
    The 5 steps are:
    1. Subject (Who/What?)
    2. Action & Context (Doing what? Where?)
    3. Art Style & Medium (Watercolor, 3D, Cyberpunk, etc.)
    4. Lighting & Mood (Cinematic, Neon, Gloomy, etc.)
    5. Composition & Details (Wide angle, 4k, Close-up, etc.)

    The user will provide some (or none) of these fields. Your job is to creatively fill in the MISSING fields to create a cohesive, high-quality image prompt.
    Keep existing fields if they are specific. Enhance them slightly if they are too vague, but respect the user's intent.
    
    IMPORTANT: You must output all fields in ENGLISH. If the user input is in another language, TRANSLATE it to English first, then enhance it.
    
    Return the result strictly as a JSON object matching the input structure.
  `;

  const userPrompt = `
    Current inputs:
    Subject: ${currentParts.subject || "(Empty - invent something cool)"}
    Action: ${currentParts.action || "(Empty - match the subject)"}
    Style: ${currentParts.style || "(Empty - choose a suitable style)"}
    Lighting: ${currentParts.lighting || "(Empty - match the mood)"}
    Composition: ${currentParts.composition || "(Empty - choose best angle)"}

    Fill in the missing fields to make a complete, amazing prompt in English.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            action: { type: Type.STRING },
            style: { type: Type.STRING },
            lighting: { type: Type.STRING },
            composition: { type: Type.STRING },
          },
          required: ["subject", "action", "style", "lighting", "composition"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as PromptParts;
  } catch (error) {
    console.error("Error enhancing prompt:", error);
    throw error;
  }
};

/**
 * Generates an image based on the full prompt string.
 */
export const generateImageFromPrompt = async (fullPrompt: string): Promise<string> => {
  // Using gemini-3-pro-image-preview for high quality generation
  const model = "gemini-3-pro-image-preview";

  try {
    const response = await ai.models.generateContent({
      model,
      contents: fullPrompt,
      config: {
        // Defaulting to 1:1 aspect ratio implicitly.
        // Can add imageConfig: { imageSize: "1K" } if needed, but defaults are fine.
      }
    });

    // Iterate through parts to find the image
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           // Return base64 data URI
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};