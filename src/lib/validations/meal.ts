import { z } from 'zod';

export const MealItemSchema = z.object({
  name: z.string(),
  portion: z.string(),
  calories: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
  fiber: z.number(),
});

export const MealAnalysisSchema = z.object({
  items: z.array(MealItemSchema),
  totals: z.object({
    calories: z.number(),
    protein: z.number(),
    carbs: z.number(),
    fat: z.number(),
    fiber: z.number(),
  }),
  confidence_score: z.number().min(0).max(100),
  disclaimer: z.string(),
});

export type MealItem = z.infer<typeof MealItemSchema>;
export type MealAnalysis = z.infer<typeof MealAnalysisSchema>;
