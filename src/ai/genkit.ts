/**
 * Genkit AI Configuration (Default AI Provider)
 * 
 * Uses Google Genkit with Gemini model for AI capabilities.
 * 
 * To use a different AI provider (OpenAI, Anthropic Claude, Ollama):
 * 1. Implement IAIProvider interface from src/lib/interfaces/ai-provider.ts
 * 2. Create your provider in src/lib/providers/
 * 3. Update the export in src/lib/providers/genkit-ai-provider.ts
 * 
 * @see src/lib/interfaces/ai-provider.ts for the interface definition
 * @see src/lib/providers/genkit-ai-provider.ts for how to swap providers
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-3.0-flash',
});
