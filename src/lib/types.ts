export type QuizQuestion = {
  question: string;
  options: string[];
  correctAnswer: string;
};

export type EvaluatedAnswer = {
  isCorrect: boolean;
  explanation: string;
  learningResources: string[];
};
