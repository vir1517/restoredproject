'use server';

/**
 * @fileOverview Summarizes a Wikipedia article to provide additional context about a location.
 *
 * - summarizeWikiArticle - A function that takes a location name and returns a summarized Wikipedia article.
 * - SummarizeWikiArticleInput - The input type for the summarizeWikiArticle function.
 * - SummarizeWikiArticleOutput - The return type for the summarizeWikiArticle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeWikiArticleInputSchema = z.object({
  locationName: z
    .string()
    .describe('The name of the location to summarize the Wikipedia article for.'),
});
export type SummarizeWikiArticleInput = z.infer<typeof SummarizeWikiArticleInputSchema>;

const SummarizeWikiArticleOutputSchema = z.object({
  summary: z.string().describe('A short summary of the Wikipedia article for the location.'),
});
export type SummarizeWikiArticleOutput = z.infer<typeof SummarizeWikiArticleOutputSchema>;

export async function summarizeWikiArticle(input: SummarizeWikiArticleInput): Promise<SummarizeWikiArticleOutput> {
  return summarizeWikiArticleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeWikiArticlePrompt',
  input: {schema: SummarizeWikiArticleInputSchema},
  output: {schema: SummarizeWikiArticleOutputSchema},
  prompt: `You are an expert summarizer of Wikipedia articles.  You will be given the name of a location, and you will summarize the Wikipedia article for that location.

Location Name: {{{locationName}}}

Summary:`,
});

const summarizeWikiArticleFlow = ai.defineFlow(
  {
    name: 'summarizeWikiArticleFlow',
    inputSchema: SummarizeWikiArticleInputSchema,
    outputSchema: SummarizeWikiArticleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
