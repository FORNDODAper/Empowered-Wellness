
'use server';
/**
 * @fileOverview A flow for translating food analysis text.
 *
 * - translateFoodAnalysis - A function to translate food analysis components.
 */

import { ai } from '@/ai/genkit';
import { TranslateFoodAnalysisInputSchema, TranslateFoodAnalysisOutputSchema, type TranslateFoodAnalysisInput, type TranslateFoodAnalysisOutput } from '@/ai/schemas';


export async function translateFoodAnalysis(input: TranslateFoodAnalysisInput): Promise<TranslateFoodAnalysisOutput> {
  const { output } = await translatePrompt(input);
  return output!;
}

const translatePrompt = ai.definePrompt({
  name: 'translateFoodAnalysisPrompt',
  input: { schema: TranslateFoodAnalysisInputSchema },
  output: { schema: TranslateFoodAnalysisOutputSchema },
  prompt: `Translate the following food analysis text to the target language: {{{targetLanguage}}}.

The text contains identified food items and a glycemic index category.
Your task is to extract and translate both of these components accurately into the target language.
The glycemic index category should be translated to its equivalent of "Low", "Medium", or "High".

Text to translate: "{{{text}}}"

Provide the translated food items and the translated glycemic index category.
`,
});
