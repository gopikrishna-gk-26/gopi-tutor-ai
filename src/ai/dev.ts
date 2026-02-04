import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-chat-history.ts';
import '@/ai/flows/ai-mentor-chatbot.ts';
import '@/ai/flows/quiz-question-generator.ts';
import '@/ai/flows/quiz-answer-evaluator.ts';