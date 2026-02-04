'use client';

import { useState } from 'react';
import {
  getQuizQuestions,
  getQuizAnswerEvaluation,
} from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Loader2,
  Sparkles,
  CheckCircle,
  XCircle,
  BookOpen,
  Target,
  FileQuestion,
  Lightbulb
} from 'lucide-react';
import type {
  QuizQuestion,
  EvaluatedAnswer,
} from '@/lib/types';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type QuizState = 'config' | 'loading' | 'active' | 'evaluating' | 'feedback' | 'finished';

const topics = ['Mathematics', 'American History', 'Cell Biology', 'World Geography'];

export default function QuizPage() {
  const [quizState, setQuizState] = useState<QuizState>('config');
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [feedback, setFeedback] = useState<EvaluatedAnswer | null>(null);
  const [score, setScore] = useState(0);
  const { toast } = useToast();

  const handleStartQuiz = async () => {
    if (!topic) {
      toast({ title: 'Please select a topic.', variant: 'destructive' });
      return;
    }
    setQuizState('loading');
    try {
      const { questions: generatedQuestions } = await getQuizQuestions({
        topic,
        numberOfQuestions: numQuestions,
      });
      if (generatedQuestions.length === 0) {
        toast({ title: 'Could not generate questions for this topic.', variant: 'destructive' });
        setQuizState('config');
        return;
      }
      setQuestions(generatedQuestions);
      setCurrentQuestionIndex(0);
      setScore(0);
      setQuizState('active');
    } catch (error) {
      toast({ title: 'Failed to generate quiz.', variant: 'destructive' });
      setQuizState('config');
    }
  };

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer) {
      toast({ title: 'Please select an answer.', variant: 'destructive' });
      return;
    }
    setQuizState('evaluating');
    const currentQuestion = questions[currentQuestionIndex];
    try {
      const evaluation = await getQuizAnswerEvaluation({
        question: currentQuestion.question,
        studentAnswer: selectedAnswer,
        correctAnswer: currentQuestion.correctAnswer,
        topic,
      });
      setFeedback(evaluation);
      if (evaluation.isCorrect) {
        setScore(score + 1);
      }
      setQuizState('feedback');
    } catch (error) {
      toast({ title: 'Failed to evaluate answer.', variant: 'destructive' });
      setQuizState('active');
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer('');
    setFeedback(null);
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setQuizState('active');
    } else {
      setQuizState('finished');
    }
  };

  const handleRestart = () => {
    setQuizState('config');
    setTopic('');
    setNumQuestions(5);
    setQuestions([]);
  };

  const currentQuestion = questions[currentQuestionIndex];

  const renderContent = () => {
    switch (quizState) {
      case 'config':
      case 'loading':
        return (
          <Card className="w-full max-w-lg mx-auto shadow-2xl">
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center gap-2">
                <FileQuestion /> Custom Quiz Generator
              </CardTitle>
              <CardDescription>
                Test your knowledge by creating a quiz on a topic of your choice.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="topic">Topic</Label>
                <Select onValueChange={setTopic} value={topic}>
                  <SelectTrigger id="topic">
                    <SelectValue placeholder="Select a topic" />
                  </SelectTrigger>
                  <SelectContent>
                    {topics.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-4">
                <Label htmlFor="num-questions">Number of Questions: {numQuestions}</Label>
                <Slider
                  id="num-questions"
                  min={1}
                  max={10}
                  step={1}
                  value={[numQuestions]}
                  onValueChange={(value) => setNumQuestions(value[0])}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleStartQuiz} className="w-full" disabled={quizState === 'loading'}>
                {quizState === 'loading' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {quizState === 'loading' ? 'Generating Quiz...' : 'Start Quiz'}
              </Button>
            </CardFooter>
          </Card>
        );
      case 'active':
      case 'evaluating':
      case 'feedback':
        return (
          <Card className="w-full max-w-2xl mx-auto shadow-2xl">
            <CardHeader>
              <Progress value={((currentQuestionIndex + 1) / questions.length) * 100} className="mb-4 h-2" />
              <CardTitle className="font-headline text-2xl">{topic} Quiz</CardTitle>
              <CardDescription>
                Question {currentQuestionIndex + 1} of {questions.length}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-semibold text-lg mb-6">{currentQuestion.question}</p>
              <RadioGroup
                value={selectedAnswer}
                onValueChange={setSelectedAnswer}
                disabled={quizState !== 'active'}
              >
                {currentQuestion.options.map((option, i) => (
                  <Label
                    key={i}
                    className={cn(
                      "flex items-center space-x-3 p-4 border rounded-lg transition-all",
                      quizState !== 'active' && option !== selectedAnswer && "opacity-50",
                      quizState !== 'active' && feedback && option === currentQuestion.correctAnswer && "bg-green-100 border-green-400 dark:bg-green-900/50",
                      quizState !== 'active' && feedback && option === selectedAnswer && !feedback.isCorrect && "bg-red-100 border-red-400 dark:bg-red-900/50",
                      quizState === 'active' && "cursor-pointer hover:bg-accent/50"
                    )}
                  >
                    <RadioGroupItem value={option} id={`option-${i}`} />
                    <span>{option}</span>
                  </Label>
                ))}
              </RadioGroup>
              {feedback && quizState === 'feedback' && (
                <Alert
                  variant={feedback.isCorrect ? 'default' : 'destructive'}
                  className="mt-6 animate-in fade-in"
                >
                  {feedback.isCorrect ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <AlertTitle className="font-headline">
                    {feedback.isCorrect ? 'Correct!' : 'Not quite...'}
                  </AlertTitle>
                  <AlertDescription>
                    <p className="mb-4">{feedback.explanation}</p>
                    {feedback.learningResources && feedback.learningResources.length > 0 && (
                      <div>
                        <h4 className="font-semibold flex items-center gap-2 mb-2"><BookOpen className="h-4 w-4" /> Learning Resources:</h4>
                        <ul className="list-disc pl-5 space-y-1">
                          {feedback.learningResources.map((link, i) => (
                            <li key={i}>
                              <Link href={link} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                                {link}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
            <CardFooter>
              {quizState === 'active' || quizState === 'evaluating' ? (
                <Button onClick={handleSubmitAnswer} className="w-full" disabled={quizState === 'evaluating'}>
                  {quizState === 'evaluating' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Answer
                </Button>
              ) : (
                <Button onClick={handleNextQuestion} className="w-full">
                  {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </Button>
              )}
            </CardFooter>
          </Card>
        );

      case 'finished':
        const percentage = (score / questions.length) * 100;
        return (
          <Card className="w-full max-w-lg mx-auto text-center shadow-2xl">
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Quiz Complete!</CardTitle>
              <CardDescription>Here&apos;s how you did on the {topic} quiz.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="relative h-40 w-40 mx-auto">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                  <path
                    className="text-border"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    strokeWidth="3"
                  />
                  <path
                    className="text-primary"
                    strokeDasharray={`${percentage}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    transform="rotate(-90 18 18)"
                  />
                </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                   <span className="text-4xl font-bold font-headline">{Math.round(percentage)}%</span>
                 </div>
              </div>
              <p className="text-xl font-semibold">You answered {score} out of {questions.length} questions correctly.</p>

            </CardContent>
            <CardFooter>
              <Button onClick={handleRestart} className="w-full">
                Take Another Quiz
              </Button>
            </CardFooter>
          </Card>
        );
    }
  };

  return <div className="p-4 sm:p-6 md:p-8 flex items-center justify-center min-h-[calc(100vh-4rem)]">{renderContent()}</div>;
}
