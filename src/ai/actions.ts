
'use server';

/**
 * Server action wrappers for AI provider.
 *
 * These delegate to the configured IAIProvider implementation.
 * To swap AI backends (OpenAI, Claude, etc.), change the provider
 * in src/lib/providers/genkit-ai-provider.ts — no consumer changes needed.
 */

import { aiProvider } from '@/lib/providers/genkit-ai-provider';
import type {
  AnalyzeFoodPhotoInput,
  AnalyzeFoodPhotoOutput,
  TranslateFoodAnalysisInput,
  TranslateFoodAnalysisOutput
} from '@/ai/schemas';

export async function analyzeFoodPhoto(input: AnalyzeFoodPhotoInput): Promise<AnalyzeFoodPhotoOutput> {
  return aiProvider.analyzeFoodPhoto(input);
}

export async function translateFoodAnalysis(input: TranslateFoodAnalysisInput): Promise<TranslateFoodAnalysisOutput> {
  return aiProvider.translateFoodAnalysis(input);
}
