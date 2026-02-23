import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetAvailableExams, useAttemptExam, useGetMySubscription } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import ExamTimer from '../components/ExamTimer';
import QuestionPalette from '../components/QuestionPalette';
import { hasSubscriptionAccess } from '../utils/subscriptionHelpers';
import { ArrowLeft, ArrowRight, Flag } from 'lucide-react';
import { SubscriptionTier } from '../backend';

export default function TakeExam() {
  const { examId } = useParams({ strict: false });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: exams, isLoading: examsLoading } = useGetAvailableExams();
  const { data: subscription } = useGetMySubscription();
  const attemptExamMutation = useAttemptExam();

  const exam = exams?.find((e) => e.id.toString() === examId);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<(number | null)[]>([]);
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [startTime] = useState(Date.now());
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [timeExpired, setTimeExpired] = useState(false);

  useEffect(() => {
    if (exam) {
      setResponses(new Array(exam.questions.length).fill(null));
    }
  }, [exam]);

  const handleResponseChange = (questionIndex: number, optionIndex: number) => {
    const newResponses = [...responses];
    newResponses[questionIndex] = optionIndex;
    setResponses(newResponses);
  };

  const handleMarkForReview = () => {
    const newMarked = new Set(markedForReview);
    if (newMarked.has(currentQuestionIndex)) {
      newMarked.delete(currentQuestionIndex);
    } else {
      newMarked.add(currentQuestionIndex);
    }
    setMarkedForReview(newMarked);
  };

  const handleSubmit = useCallback(async () => {
    if (!exam) return;

    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    const finalResponses = responses.map((r) => BigInt(r ?? 0));

    try {
      const attemptId = await attemptExamMutation.mutateAsync({
        examId: exam.id,
        responses: finalResponses,
        timeTaken: BigInt(timeTaken),
      });
      navigate({ to: '/exams/results/$attemptId', params: { attemptId: attemptId.toString() } });
    } catch (error) {
      console.error('Failed to submit exam:', error);
    }
  }, [exam, responses, startTime, attemptExamMutation, navigate]);

  const handleTimeExpired = useCallback(() => {
    setTimeExpired(true);
    handleSubmit();
  }, [handleSubmit]);

  if (!identity) {
    return (
      <Alert>
        <AlertDescription>Please log in to take exams.</AlertDescription>
      </Alert>
    );
  }

  if (examsLoading) {
    return <div className="text-center py-12">Loading exam...</div>;
  }

  if (!exam) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Exam not found.</AlertDescription>
      </Alert>
    );
  }

  const userTier = subscription?.tier || SubscriptionTier.free;
  if (!hasSubscriptionAccess(userTier, exam.requiresSubscription)) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertDescription>
            You need a {exam.requiresSubscription} subscription to access this exam.
          </AlertDescription>
        </Alert>
        <Button onClick={() => navigate({ to: '/subscription' })}>Upgrade Subscription</Button>
      </div>
    );
  }

  const currentQuestion = exam.questions[currentQuestionIndex];
  const answeredCount = responses.filter((r) => r !== null).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate({ to: '/exams' })} disabled={attemptExamMutation.isPending}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Exit Exam
        </Button>
        <ExamTimer durationSeconds={Number(exam.duration)} onTimeExpired={handleTimeExpired} />
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>
                  Question {currentQuestionIndex + 1} of {exam.questions.length}
                </span>
                <Button
                  variant={markedForReview.has(currentQuestionIndex) ? 'default' : 'outline'}
                  size="sm"
                  onClick={handleMarkForReview}
                >
                  <Flag className="mr-2 h-4 w-4" />
                  {markedForReview.has(currentQuestionIndex) ? 'Marked' : 'Mark for Review'}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-lg leading-relaxed">{currentQuestion.questionText}</p>

              <RadioGroup
                value={responses[currentQuestionIndex]?.toString() ?? ''}
                onValueChange={(value) => handleResponseChange(currentQuestionIndex, parseInt(value))}
              >
                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => (
                    <div key={idx} className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent transition-colors">
                      <RadioGroupItem value={idx.toString()} id={`option-${idx}`} />
                      <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer">
                        {option}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                  disabled={currentQuestionIndex === 0}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Previous
                </Button>
                {currentQuestionIndex < exam.questions.length - 1 ? (
                  <Button onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={() => setShowSubmitDialog(true)} disabled={attemptExamMutation.isPending}>
                    Submit Exam
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <QuestionPalette
            totalQuestions={exam.questions.length}
            currentQuestion={currentQuestionIndex}
            answeredQuestions={responses.map((r, i) => r !== null ? i : -1).filter(i => i >= 0)}
            markedQuestions={Array.from(markedForReview)}
            onQuestionClick={setCurrentQuestionIndex}
          />
        </div>
      </div>

      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Exam?</AlertDialogTitle>
            <AlertDialogDescription>
              You have answered {answeredCount} out of {exam.questions.length} questions.
              {answeredCount < exam.questions.length && ' Unanswered questions will be marked as incorrect.'}
              <br />
              Are you sure you want to submit?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmit} disabled={attemptExamMutation.isPending}>
              {attemptExamMutation.isPending ? 'Submitting...' : 'Submit'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
