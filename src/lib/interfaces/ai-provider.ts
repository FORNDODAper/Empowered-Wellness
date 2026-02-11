/**
 * AI Provider Interface
 * 
 * Abstraction for AI capabilities. Default uses Google Genkit + Gemini.
 * Can be swapped for OpenAI, Anthropic Claude, Ollama, etc.
 * 
 * To swap implementations:
 * 1. Create a class implementing IAIProvider
 * 2. Update the export in src/lib/providers/genkit-ai-provider.ts
 * 
 * @example OpenAI Implementation
 * ```typescript
 * import type { IAIProvider } from '../interfaces/ai-provider';
 * import OpenAI from 'openai';
 * 
 * export class OpenAIProvider implements IAIProvider {
 *   private client = new OpenAI();
 *   
 *   async analyzeFoodPhoto(input) {
 *     const response = await this.client.chat.completions.create({
 *       model: 'gpt-4-vision-preview',
 *       messages: [{
 *         role: 'user',
 *         content: [
 *           { type: 'text', text: 'Analyze this food photo...' },
 *           { type: 'image_url', image_url: { url: input.photoDataUri } }
 *         ]
 *       }]
 *     });
 *     // Parse and return structured response
 *   }
 * }
 * ```
 */

import type { 
  AnalyzeFoodPhotoInput, 
  AnalyzeFoodPhotoOutput,
  TranslateFoodAnalysisInput,
  TranslateFoodAnalysisOutput 
} from '@/ai/schemas';

/**
 * AI Provider interface for food analysis and translation capabilities
 */
export interface IAIProvider {
  /**
   * Analyze a food photo and return nutritional information
   * @param input - Photo data URI and target language
   * @returns Identified food items, calories, and glycemic index
   */
  analyzeFoodPhoto(input: AnalyzeFoodPhotoInput): Promise<AnalyzeFoodPhotoOutput>;

  /**
   * Translate food analysis to another language
   * @param input - Text to translate and target language
   * @returns Translated food items and GI category
   */
  translateFoodAnalysis(input: TranslateFoodAnalysisInput): Promise<TranslateFoodAnalysisOutput>;
}
