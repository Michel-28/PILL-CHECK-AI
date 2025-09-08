'use server';
/**
 * @fileOverview Identifies a pill from an image using AI.
 *
 * - identifyPillFromImage - A function that identifies a pill from an image.
 * - IdentifyPillFromImageInput - The input type for the identifyPillFromImage function.
 * - IdentifyPillFromImageOutput - The return type for the identifyPillFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyPillFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a pill, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyPillFromImageInput = z.infer<typeof IdentifyPillFromImageInputSchema>;

const IdentifyPillFromImageOutputSchema = z.object({
  pillName: z.string().describe('The name of the identified pill.'),
  confidence: z.number().describe('The confidence score of the identification.'),
});
export type IdentifyPillFromImageOutput = z.infer<typeof IdentifyPillFromImageOutputSchema>;

export async function identifyPillFromImage(input: IdentifyPillFromImageInput): Promise<IdentifyPillFromImageOutput> {
  return identifyPillFromImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyPillFromImagePrompt',
  input: {schema: IdentifyPillFromImageInputSchema},
  output: {schema: IdentifyPillFromImageOutputSchema},
  prompt: `You are an AI assistant specializing in identifying pills from images.

  Analyze the provided image and identify the pill, providing its name and a confidence score.

  Here is the image of the pill:
  {{media url=photoDataUri}}
  `,
});

const identifyPillFromImageFlow = ai.defineFlow(
  {
    name: 'identifyPillFromImageFlow',
    inputSchema: IdentifyPillFromImageInputSchema,
    outputSchema: IdentifyPillFromImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
