import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Ingredient, Recipe } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Constants for Models
const TEXT_MODEL = "gemini-3-flash-preview";
const VISION_MODEL = "gemini-2.5-flash-image";

/**
 * Estimates calories for a specific item and quantity.
 */
export const estimateCalories = async (name: string, quantity: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: `Calculate the approximate calories for: "${quantity} of ${name}". 
    Return ONLY the number and unit (e.g., "150 kcal" or "95 cal"). 
    If you cannot calculate it, return empty string.`,
  });

  return response.text ? response.text.trim() : "";
};

/**
 * Parses a natural language string into a list of ingredients with shelf life estimates.
 */
export const parseIngredientsFromText = async (text: string): Promise<Partial<Ingredient & { shelfLifeDays: number }>[]> => {
  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: `Extract grocery items from this text: "${text}". 
    
    Rules:
    1. If the text explicitly mentions when an item expires (e.g., "expiring in 5 days", "good for a week"), use that for 'shelfLifeDays'.
    2. If no expiry is mentioned, provide a standard shelf-life estimate for fresh items (e.g., Milk ~7, Rice ~365).
    3. Extract specific quantities and units if provided (e.g., "2 lbs", "1 gallon").

    Return a JSON array. For each item:
    - name (string)
    - quantity (string, e.g. "1 count" if unspecified)
    - category (produce, dairy, meat, pantry, frozen, other)
    - calories (string estimate)
    - shelfLifeDays (number)`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            quantity: { type: Type.STRING },
            category: { type: Type.STRING, enum: ['produce', 'dairy', 'meat', 'pantry', 'frozen', 'other'] },
            calories: { type: Type.STRING },
            shelfLifeDays: { type: Type.INTEGER }
          },
          required: ['name', 'quantity', 'category', 'shelfLifeDays']
        }
      } as Schema
    }
  });

  if (response.text) {
    try {
      return JSON.parse(response.text);
    } catch (e) {
      console.error("Failed to parse ingredients", e);
      return [];
    }
  }
  return [];
};

/**
 * Analyzes an image to identify food items with shelf life.
 */
export const identifyIngredientsFromImage = async (base64Image: string): Promise<Partial<Ingredient & { shelfLifeDays: number }>[]> => {
  // Robustly extract mime type and data
  const match = base64Image.match(/^data:(image\/[^;]+);base64,(.+)$/);
  let mimeType = "image/jpeg";
  let data = base64Image;

  if (match) {
    mimeType = match[1];
    data = match[2];
  } else if (base64Image.includes('base64,')) {
    const parts = base64Image.split('base64,');
    data = parts[1];
    const mimeMatch = parts[0].match(/data:(image\/[^;]+);/);
    if (mimeMatch) mimeType = mimeMatch[1];
  }
  
  const response = await ai.models.generateContent({
    model: VISION_MODEL,
    contents: {
      parts: [
        {
          inlineData: {
            data: data,
            mimeType: mimeType 
          }
        },
        {
          text: "Identify all visible food ingredients. Return a JSON array. For each item: 'name', 'quantity', 'category' (produce, dairy, meat, pantry, frozen, other), 'calories', and 'shelfLifeDays' (integer estimate of days it stays fresh)."
        }
      ]
    },
  });

  const text = response.text || "[]";
  const jsonMatch = text.match(/\[.*\]/s);
  
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error("Failed to parse image ingredients", e);
      return [];
    }
  }
  return [];
};

/**
 * Generates recipes with an image prompt.
 */
export const generateRecipesFromIngredients = async (ingredients: Ingredient[]): Promise<Recipe[]> => {
  const ingredientNames = ingredients.map(i => `${i.quantity} ${i.name}`).join(", ");
  
  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: `Suggest 3 creative recipes using: ${ingredientNames}.
    Return a JSON array. Each recipe must have: title, description, ingredients (array), instructions (array), prepTime, calories, and imagePrompt (a short, descriptive English sentence describing the finished dish for an AI image generator).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
            prepTime: { type: Type.STRING },
            calories: { type: Type.STRING },
            imagePrompt: { type: Type.STRING }
          },
          required: ['title', 'description', 'ingredients', 'instructions', 'prepTime', 'imagePrompt']
        }
      } as Schema
    }
  });

  if (response.text) {
    const rawRecipes = JSON.parse(response.text);
    return rawRecipes.map((r: any) => ({
      ...r,
      id: Math.random().toString(36).substr(2, 9)
    }));
  }
  return [];
};

/**
 * Chat with the Sous Chef.
 */
export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  const chat = ai.chats.create({
    model: TEXT_MODEL,
    history: history,
    config: {
      systemInstruction: "You are FFridge, a witty Sous Chef. Format your answers nicely. Use bolding (**) for key terms and lists/bullet points where appropriate. Keep it concise."
    }
  });

  const result = await chat.sendMessage({ message });
  return result.text || "Sorry, I couldn't think of a response.";
};