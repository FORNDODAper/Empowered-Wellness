import { config } from 'dotenv';
config();

import '@/ai/schemas.ts';
import '@/ai/flows/analyze-food-photo.ts';
import '@/ai/flows/translate-food-analysis.ts';
