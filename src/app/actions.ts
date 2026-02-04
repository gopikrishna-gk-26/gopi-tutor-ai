'use server';

import {
  aiMentorChatbot,
  type AiMentorChatbotInput,
} from '@/ai/flows/ai-mentor-chatbot';
import {
  generateQuizQuestions,
  type GenerateQuizQuestionsInput,
} from '@/ai/flows/quiz-question-generator';
import {
  evaluateQuizAnswer,
  type EvaluateQuizAnswerInput,
} from '@/ai/flows/quiz-answer-evaluator';
import {
  summarizeChatHistory,
  type SummarizeChatHistoryInput,
} from '@/ai/flows/summarize-chat-history';

export const getAiMentorResponse = async (input: AiMentorChatbotInput) => {
  return await aiMentorChatbot(input);
};

export const getQuizQuestions = async (input: GenerateQuizQuestionsInput) => {
  return await generateQuizQuestions(input);
};

export const getQuizAnswerEvaluation = async (
  input: EvaluateQuizAnswerInput
) => {
  return await evaluateQuizAnswer(input);
};

export const getChatSummary = async (input: SummarizeChatHistoryInput) => {
  return await summarizeChatHistory(input);
};
