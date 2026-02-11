
import {z} from 'zod';

/**
 * @fileoverview This file contains the Zod schemas and TypeScript types 
 * for the AI flows. Separating them into this file avoids Next.js
 * "use server" directive export errors.
 */

// Schema for analyzeFoodPhoto flow
export const AnalyzeFoodPhotoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a meal, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z.enum(['en', 'es', 'pt']).describe('The language for the analysis output (English, Spanish, or Portuguese).'),
});
export type AnalyzeFoodPhotoInput = z.infer<typeof AnalyzeFoodPhotoInputSchema>;

export const AnalyzeFoodPhotoOutputSchema = z.object({
  foodItems: z.string().describe('The identified food items in the photo, translated to the specified language.'),
  calories: z.number().describe('The estimated total calories of the meal.'),
  glycemicIndex: z.object({
      value: z.number().describe('The estimated numerical glycemic index of the meal.'),
      category: z.string().describe('The glycemic index category (e.g., "Low", "Medium", "High"), translated to the specified language.')
  }),
  language: z.string().describe('The language of the analysis output, matching the input language.'),
});
export type AnalyzeFoodPhotoOutput = z.infer<typeof AnalyzeFoodPhotoOutputSchema>;


// Schema for translateFoodAnalysis flow
export const TranslateFoodAnalysisInputSchema = z.object({
  text: z.string().describe('The food analysis text to translate. Should contain food items and a GI category.'),
  targetLanguage: z.enum(['en', 'es', 'pt']).describe('The target language for the translation (English, Spanish, or Portuguese).'),
});
export type TranslateFoodAnalysisInput = z.infer<typeof TranslateFoodAnalysisInputSchema>;

export const TranslateFoodAnalysisOutputSchema = z.object({
  foodItems: z.string().describe('The translated food items.'),
  glycemicIndexCategory: z.string().describe('The translated glycemic index category (Low, Medium, or High).'),
});
export type TranslateFoodAnalysisOutput = z.infer<typeof TranslateFoodAnalysisOutputSchema>;
