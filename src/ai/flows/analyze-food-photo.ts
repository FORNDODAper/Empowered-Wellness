
'use server';

/**
 * @fileOverview Food analysis AI agent.
 *
 * - analyzeFoodPhoto - A function that handles the food analysis process.
 */

import {ai} from '@/ai/genkit';
import { AnalyzeFoodPhotoInputSchema, AnalyzeFoodPhotoOutputSchema, type AnalyzeFoodPhotoInput } from '@/ai/schemas';

export async function analyzeFoodPhoto(input: AnalyzeFoodPhotoInput) {
  const {output} = await analyzeFoodPhotoPrompt(input);
  if (!output) {
    throw new Error('AI analysis failed to generate output. Please try again with a clearer photo.');
  }
  return {...output, language: input.language};
}

const analyzeFoodPhotoPrompt = ai.definePrompt({
  name: 'analyzeFoodPhotoPrompt',
  input: {schema: AnalyzeFoodPhotoInputSchema},
  output: {schema: AnalyzeFoodPhotoOutputSchema},
  prompt: `You are a nutritional expert, skilled at analyzing photos of food. Your response must be in the language: {{{language}}}.

You will analyze the photo of the meal and perform the following tasks, ensuring all textual output is in the specified language:
1. Identify the different food items present in the meal.
2. Estimate the total calories for the entire meal.
3. Estimate the numerical glycemic index.
4. Classify the glycemic index as Low, Medium, or High.

Photo: {{media url=photoDataUri}}

Respond with the identified food items, total calories, and the glycemic index value and category.
All text in your response, including food names and GI category, must be in {{{language}}}.`,
});
