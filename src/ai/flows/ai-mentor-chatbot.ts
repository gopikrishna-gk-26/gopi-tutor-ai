'use server';

/**
 * @fileOverview Implements an AI-powered chatbot for student study assistance.
 *
 * - aiMentorChatbot - The main function to interact with the chatbot.
 * - AiMentorChatbotInput - Input type for the aiMentorChatbot function.
 * - AiMentorChatbotOutput - Output type for the aiMentorChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiMentorChatbotInputSchema = z.object({
  question: z.string().describe('The student\'s question or request.'),
});
export type AiMentorChatbotInput = z.infer<typeof AiMentorChatbotInputSchema>;

const AiMentorChatbotOutputSchema = z.object({
  answer: z.string().describe('The chatbot\'s answer or response.'),
});
export type AiMentorChatbotOutput = z.infer<typeof AiMentorChatbotOutputSchema>;

export async function aiMentorChatbot(input: AiMentorChatbotInput): Promise<AiMentorChatbotOutput> {
  return aiMentorChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiMentorChatbotPrompt',
  input: {schema: AiMentorChatbotInputSchema},
  output: {schema: AiMentorChatbotOutputSchema},
  prompt: `You are an AI-powered study assistant chatbot designed to help students with their learning.

  A student has asked the following question:
  {{question}}

  Provide a helpful and informative answer.`,
});

const aiMentorChatbotFlow = ai.defineFlow(
  {
    name: 'aiMentorChatbotFlow',
    inputSchema: AiMentorChatbotInputSchema,
    outputSchema: AiMentorChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
