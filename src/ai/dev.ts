import { config } from 'dotenv';
config();

import '@/ai/flows/symptom-checker-flow.ts';
import '@/ai/flows/medical-report-summarizer-flow.ts';