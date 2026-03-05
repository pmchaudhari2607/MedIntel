'use server';
/**
 * @fileOverview An AI symptom analysis agent that processes user-described symptoms.
 *
 * - checkSymptoms - A function that handles the symptom checking process.
 * - SymptomCheckerInput - The input type for the checkSymptoms function.
 * - SymptomCheckerOutput - The return type for the checkSymptoms function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SymptomCheckerInputSchema = z.object({
  symptoms: z.string().describe('A natural language description of the patient\'s symptoms.'),
});
export type SymptomCheckerInput = z.infer<typeof SymptomCheckerInputSchema>;

const SymptomCheckerOutputSchema = z.object({
  possibleConditions: z.array(z.string()).describe('A list of possible conditions based on the symptoms.'),
  precautions: z.array(z.string()).describe('A list of precautions or general advice.'),
  recommendedSpecialist: z.string().describe('The type of medical specialist recommended.'),
  disclaimer: z
    .string()
    .describe(
      'A clear disclaimer stating this is for informational purposes only and is not a medical diagnosis.'
    ),
});
export type SymptomCheckerOutput = z.infer<typeof SymptomCheckerOutputSchema>;

export async function checkSymptoms(input: SymptomCheckerInput): Promise<SymptomCheckerOutput> {
  return symptomCheckerFlow(input);
}

const symptomCheckerPrompt = ai.definePrompt({
  name: 'symptomCheckerPrompt',
  input: {schema: SymptomCheckerInputSchema},
  output: {schema: SymptomCheckerOutputSchema},
  prompt: `You are an AI health assistant providing informational guidance. You are NOT a medical professional and should not provide medical diagnoses.

Based on the following symptoms, provide possible conditions, general precautions, and recommend a suitable medical specialist. Do not provide a medical diagnosis.

It is crucial to include a clear disclaimer that this is for informational purposes only and is not a medical diagnosis. Always include the exact disclaimer: "This tool provides informational guidance only and is not a medical diagnosis. Always consult with a qualified healthcare professional for medical advice."

Symptoms: {{{symptoms}}}`,
});

const symptomCheckerFlow = ai.defineFlow(
  {
    name: 'symptomCheckerFlow',
    inputSchema: SymptomCheckerInputSchema,
    outputSchema: SymptomCheckerOutputSchema,
  },
  async input => {
    const {output} = await symptomCheckerPrompt(input);
    return output!;
  }
);
