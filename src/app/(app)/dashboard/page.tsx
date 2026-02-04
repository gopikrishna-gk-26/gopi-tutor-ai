'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { getChatSummary } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, History } from 'lucide-react';

const mockQuizHistory = [
  { topic: 'Algebra', score: 85, date: '2 days ago' },
  { topic: 'World War II', score: 92, date: '5 days ago' },
  { topic: 'Cell Biology', score: 78, date: '1 week ago' },
];

const mockChatHistory = `Student: What is the powerhouse of the cell?
AI: The powerhouse of the cell is the mitochondrion.
Student: Can you explain what that means?
AI: Certainly. Mitochondria are organelles that generate most of the cell's supply of adenosine triphosphate (ATP), used as a source of chemical energy.
Student: Thanks!
`;

export default function DashboardPage() {
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const { toast } = useToast();

  const handleSummarize = async () => {
    setIsSummarizing(true);
    setSummary('');
    try {
      const result = await getChatSummary({ chatHistory: mockChatHistory });
      setSummary(result.summary);
    } catch (error) {
      console.error('Error summarizing chat history:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate chat summary. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="mb-8">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Welcome Back, Student!
        </h1>
        <p className="text-muted-foreground">Here&apos;s a snapshot of your learning journey.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
              <History className="h-6 w-6" />
              Quiz Performance
            </CardTitle>
            <CardDescription>Review your recent quiz results.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {mockQuizHistory.map((quiz, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <p className="font-medium">{quiz.topic}</p>
                    <p className="text-sm text-muted-foreground">{quiz.date}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Progress value={quiz.score} className="h-3 flex-1" />
                    <span className="font-semibold text-primary">{quiz.score}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
              <Sparkles className="h-6 w-6 text-yellow-500" />
              Chatbot Interactions
            </CardTitle>
            <CardDescription>
              Get a quick summary of your recent conversations with the AI Mentor.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {summary ? (
              <div className="rounded-lg border bg-secondary/50 p-4 text-sm">{summary}</div>
            ) : (
              <div className="flex h-24 items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Click the button to generate a summary.</p>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button onClick={handleSummarize} disabled={isSummarizing} className="w-full">
              {isSummarizing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              {isSummarizing ? 'Generating...' : summary ? 'Regenerate Summary' : 'Summarize Chat History'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
