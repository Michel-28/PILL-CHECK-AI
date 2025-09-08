'use server';
/**
 * @fileOverview Translates and provides information about a medicine.
 *
 * - getMedicineInfo - A function that provides details about a medicine in a specified language.
 * - GetMedicineInfoInput - The input type for the getMedicineInfo function.
 * - GetMedicineInfoOutput - The return type for the getMedicineInfo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetMedicineInfoInputSchema = z.object({
  medicineName: z.string().describe('The name of the medicine.'),
  language: z.string().describe('The Indian language to translate the information into.'),
});
export type GetMedicineInfoInput = z.infer<typeof GetMedicineInfoInputSchema>;

const GetMedicineInfoOutputSchema = z.object({
  translatedMedicineName: z.string().describe('The name of the medicine translated into the specified language.'),
  intendedUse: z.string().describe('The intended use of the medicine in the specified language.'),
  sideEffects: z.string().describe('Possible side effects of the medicine in the specified language.'),
  precautions: z.string().describe('Precautions to take with the medicine in the specified language.'),
});
export type GetMedicineInfoOutput = z.infer<typeof GetMedicineInfoOutputSchema>;

export async function getMedicineInfo(input: GetMedicineInfoInput): Promise<GetMedicineInfoOutput> {
  return getMedicineInfoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getMedicineInfoPrompt',
  input: {schema: GetMedicineInfoInputSchema},
  output: {schema: GetMedicineInfoOutputSchema},
  prompt: `You are a helpful medical assistant. For the given medicine name, provide its details in the specified Indian language.

Medicine Name: {{{medicineName}}}
Language: {{{language}}}

Translate the medicine name and provide the intended use, possible side effects, and precautions in a clear and simple manner suitable for low-literacy users.
`,
});

const getMedicineInfoFlow = ai.defineFlow(
  {
    name: 'getMedicineInfoFlow',
    inputSchema: GetMedicineInfoInputSchema,
    outputSchema: GetMedicineInfoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
