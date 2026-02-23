import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetExamAttempt, useGetAvailableExams } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ScoreSummary from '../components/ScoreSummary';
import AnswerReview from '../components/AnswerReview';
import { ArrowLeft } from 'lucide-react';

export default function ExamResults() {
  const { attemptId } = useParams({ strict: false });
  const navigate = useNavigate();
  const { data: attempt, isLoading: attemptLoading, error: attemptError } = useGetExamAttempt(attemptId || '');
  const { data: exams, isLoading: examsLoading } = useGetAvailableExams();

  const exam = exams?.find((e) => e.id === attempt?.examId);

  if (attemptError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load exam results. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  if (attemptLoading || examsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  if (!attempt || !exam) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate({ to: '/exams' })}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Exams
        </Button>
        <Alert>
          <AlertDescription>Exam attempt not found.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate({ to: '/exams' })}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Exams
      </Button>

      <ScoreSummary
        score={Number(attempt.score)}
        totalMarks={Number(exam.totalMarks)}
        timeTaken={Number(attempt.timeTaken)}
        examTitle={exam.title}
      />

      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-6">Answer Review</h2>
        <AnswerReview exam={exam} attempt={attempt} />
      </Card>
    </div>
  );
}
