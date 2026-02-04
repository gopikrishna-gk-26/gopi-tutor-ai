'use server';
/**
 * @fileOverview Flow for evaluating quiz answers and providing feedback.
 *
 * - evaluateQuizAnswer - A function that evaluates the answer to a quiz question.
 * - EvaluateQuizAnswerInput - The input type for the evaluateQuizAnswer function.
 * - EvaluateQuizAnswerOutput - The return type for the evaluateQuizAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateQuizAnswerInputSchema = z.object({
  question: z.string().describe('The quiz question.'),
  studentAnswer: z.string().describe('The student\u0027s answer to the question.'),
  correctAnswer: z.string().describe('The correct answer to the question.'),
  topic: z.string().describe('The topic of the quiz question.'),
});
export type EvaluateQuizAnswerInput = z.infer<typeof EvaluateQuizAnswerInputSchema>;

const EvaluateQuizAnswerOutputSchema = z.object({
  isCorrect: z.boolean().describe('Whether the student\u0027s answer is correct.'),
  explanation: z.string().describe('An explanation of why the answer is correct or incorrect.'),
  learningResources: z.array(z.string()).describe('Links to learning resources related to the topic.'),
});
export type EvaluateQuizAnswerOutput = z.infer<typeof EvaluateQuizAnswerOutputSchema>;

export async function evaluateQuizAnswer(input: EvaluateQuizAnswerInput): Promise<EvaluateQuizAnswerOutput> {
  return evaluateQuizAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateQuizAnswerPrompt',
  input: {schema: EvaluateQuizAnswerInputSchema},
  output: {schema: EvaluateQuizAnswerOutputSchema},
  prompt: `You are an expert tutor evaluating a student\u0027s answer to a quiz question.

  Question: {{{question}}}
  Student Answer: {{{studentAnswer}}}
  Correct Answer: {{{correctAnswer}}}
  Topic: {{{topic}}}

You will determine if the student\u0027s answer is correct. Provide a detailed explanation of why the answer is correct or incorrect. Also, provide a list of learning resources related to the topic to help the student learn more.

  Return the answer in JSON format.
  `,
});

const evaluateQuizAnswerFlow = ai.defineFlow(
  {
    name: 'evaluateQuizAnswerFlow',
    inputSchema: EvaluateQuizAnswerInputSchema,
    outputSchema: EvaluateQuizAnswerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
