import { GoogleGenAI, Type } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not defined");
}

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const MealAnalysisSchemaInfo = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          portion: { type: Type.STRING },
          calories: { type: Type.INTEGER },
          protein: { type: Type.INTEGER },
          carbs: { type: Type.INTEGER },
          fat: { type: Type.INTEGER },
          fiber: { type: Type.INTEGER },
        },
        required: ["name", "portion", "calories", "protein", "carbs", "fat", "fiber"],
      },
    },
    totals: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.INTEGER },
        protein: { type: Type.INTEGER },
        carbs: { type: Type.INTEGER },
        fat: { type: Type.INTEGER },
        fiber: { type: Type.INTEGER },
      },
      required: ["calories", "protein", "carbs", "fat", "fiber"],
    },
    confidence_score: { type: Type.INTEGER },
    disclaimer: { type: Type.STRING },
  },
  required: ["items", "totals", "confidence_score", "disclaimer"],
};
