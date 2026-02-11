/**
 * Genkit + Gemini Implementation of IAIProvider
 * 
 * This is the DEFAULT AI implementation using Google Genkit with Gemini model.
 * 
 * To use a different AI provider (OpenAI, Claude, Ollama):
 * 1. Create a new class implementing IAIProvider
 * 2. Change the export at the bottom of this file to use your implementation
 * 
 * @see src/lib/interfaces/ai-provider.ts for the interface definition
 * 
 * @example OpenAI Implementation
 * ```typescript
 * import type { IAIProvider } from '../interfaces/ai-provider';
 * import OpenAI from 'openai';
 * 
 * export class OpenAIProvider implements IAIProvider {
 *   private client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
 *   
 *   async analyzeFoodPhoto(input) {
 *     // Use GPT-4 Vision to analyze food photos
 *   }
 *   
 *   async translateFoodAnalysis(input) {
 *     // Use GPT-4 for translation
 *   }
 * }
 * 
 * export const aiProvider = new OpenAIProvider();
 * ```
 */

import type { IAIProvider } from '../interfaces/ai-provider';
import { analyzeFoodPhoto as genkitAnalyze } from '@/ai/flows/analyze-food-photo';
import { translateFoodAnalysis as genkitTranslate } from '@/ai/flows/translate-food-analysis';
import type { 
  AnalyzeFoodPhotoInput, 
  AnalyzeFoodPhotoOutput,
  TranslateFoodAnalysisInput,
  TranslateFoodAnalysisOutput 
} from '@/ai/schemas';

export class GenkitAIProvider implements IAIProvider {
  async analyzeFoodPhoto(input: AnalyzeFoodPhotoInput): Promise<AnalyzeFoodPhotoOutput> {
    return genkitAnalyze(input);
  }

  async translateFoodAnalysis(input: TranslateFoodAnalysisInput): Promise<TranslateFoodAnalysisOutput> {
    return genkitTranslate(input);
  }
}

/**
 * Default AI provider instance
 * 
 * To swap implementations, replace GenkitAIProvider with your custom class:
 * @example
 * import { OpenAIProvider } from './openai-provider';
 * export const aiProvider: IAIProvider = new OpenAIProvider();
 */
export const aiProvider: IAIProvider = new GenkitAIProvider();
