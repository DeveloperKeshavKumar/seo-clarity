// src/ai/flows/simplify-seo-explanations.ts
'use server';

/**
 * @fileOverview A flow that simplifies SEO explanations using the Gemini API.
 *
 * - simplifySEOExplanations - A function that simplifies complex SEO terms and jargon into easy-to-understand explanations.
 * - SimplifySEOExplanationsInput - The input type for the simplifySEOExplanations function.
 * - SimplifySEOExplanationsOutput - The return type for the simplifySEOExplanations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SimplifySEOExplanationsInputSchema = z.object({
  text: z.string().describe('The text containing SEO terms and jargon to simplify.'),
});
export type SimplifySEOExplanationsInput = z.infer<typeof SimplifySEOExplanationsInputSchema>;

const SimplifySEOExplanationsOutputSchema = z.object({
  simplifiedText: z.string().describe('The simplified text explanation.'),
});
export type SimplifySEOExplanationsOutput = z.infer<typeof SimplifySEOExplanationsOutputSchema>;

export async function simplifySEOExplanations(input: SimplifySEOExplanationsInput): Promise<SimplifySEOExplanationsOutput> {
  return simplifySEOExplanationsFlow(input);
}

const simplifySEOExplanationsPrompt = ai.definePrompt({
  name: 'simplifySEOExplanationsPrompt',
  input: {schema: SimplifySEOExplanationsInputSchema},
  output: {schema: SimplifySEOExplanationsOutputSchema},
  prompt: `You are an expert SEO simplifier. Your job is to take complex SEO terms and jargon and explain them in a way that is easy to understand for non-technical users.

  Original Text: {{{text}}}

  Simplified Text:`, //Crucially, the prompt instructs the model to generate simplified explanations from original text.
});

const simplifySEOExplanationsFlow = ai.defineFlow(
  {
    name: 'simplifySEOExplanationsFlow',
    inputSchema: SimplifySEOExplanationsInputSchema,
    outputSchema: SimplifySEOExplanationsOutputSchema,
  },
  async input => {
    const {output} = await simplifySEOExplanationsPrompt(input);
    return output!;
  }
);
