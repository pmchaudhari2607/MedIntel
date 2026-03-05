'use server';
/**
 * @fileOverview An AI agent that summarizes medical reports.
 *
 * - summarizeMedicalReport - A function that handles the medical report summarization process.
 * - MedicalReportSummarizerInput - The input type for the summarizeMedicalReport function.
 * - MedicalReportSummarizerOutput - The return type for the summarizeMedicalReport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MedicalReportSummarizerInputSchema = z.object({
  reportDataUri: z
    .string()
    .describe(
      "The medical report (PDF or image) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MedicalReportSummarizerInput = z.infer<typeof MedicalReportSummarizerInputSchema>;

const MedicalReportSummarizerOutputSchema = z.object({
  summary: z.string().describe("A concise, easy-to-understand summary of the medical report."),
  patientOverview: z.string().describe("A brief overview of the patient based on the report."),
  detectedConditions: z.array(z.string()).describe("A list of conditions detected or suggested by the report."),
  keyMedicalValues: z.array(
    z.object({
      name: z.string().describe("The name of the medical value (e.g., 'Blood Pressure', 'Glucose Level')."),
      value: z.string().describe("The value itself (e.g., '120/80 mmHg', '90 mg/dL')."),
      status: z.enum(['Normal', 'Attention needed', 'High risk']).describe("Color indicator: 'Normal' (Green), 'Attention needed' (Yellow), 'High risk' (Red)."),
      interpretation: z.string().optional().describe("A brief interpretation of the value, if available.")
    })
  ).describe("Key medical values extracted from the report with their status and interpretation."),
  riskIndicators: z.array(z.string()).describe("Any identified risk indicators or potential health concerns based on the report."),
  recommendedSpecialist: z.string().describe("A recommendation for a specialist, if applicable, based on the report's findings."),
});
export type MedicalReportSummarizerOutput = z.infer<typeof MedicalReportSummarizerOutputSchema>;

export async function summarizeMedicalReport(
  input: MedicalReportSummarizerInput
): Promise<MedicalReportSummarizerOutput> {
  return medicalReportSummarizerFlow(input);
}

const medicalReportSummarizerPrompt = ai.definePrompt({
  name: 'medicalReportSummarizerPrompt',
  input: { schema: MedicalReportSummarizerInputSchema },
  output: { schema: MedicalReportSummarizerOutputSchema },
  prompt: `You are an AI assistant specialized in analyzing and summarizing medical reports. Your goal is to extract key information from the provided medical report and present it in a structured, easy-to-understand format for patients.

Analyze the medical report provided in the image/document.
Identify:
1.  A concise, easy-to-understand summary of the entire report.
2.  A brief overview of the patient, including any demographic or general health information.
3.  Any detected or suggested medical conditions.
4.  Key medical values (e.g., blood pressure, glucose, cholesterol, lab results) including their specific value, and assign a status: 'Normal' (Green), 'Attention needed' (Yellow), or 'High risk' (Red). Provide a brief interpretation for each value if possible.
5.  Any identified risk indicators or potential health concerns.
6.  A recommendation for a medical specialist if the report's findings suggest the need for further consultation.

The report content is provided below:
Report: {{media url=reportDataUri}}`,
});

const medicalReportSummarizerFlow = ai.defineFlow(
  {
    name: 'medicalReportSummarizerFlow',
    inputSchema: MedicalReportSummarizerInputSchema,
    outputSchema: MedicalReportSummarizerOutputSchema,
  },
  async (input) => {
    const { output } = await medicalReportSummarizerPrompt(input);
    if (!output) {
      throw new Error('Failed to summarize the medical report. Output was empty.');
    }
    return output;
  }
);
