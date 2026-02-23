import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Award, Lock, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { Exam, ExamAttempt, SubscriptionTier } from '../backend';

interface ExamCardProps {
  exam: Exam;
  attempt?: ExamAttempt;
}

export default function ExamCard({ exam, attempt }: ExamCardProps) {
  const navigate = useNavigate();

  const isCompleted = !!attempt?.completed;
  const examTypeColor = exam.examType.toLowerCase() === 'weekly' ? 'bg-blue-500' : 'bg-purple-500';
  const tierBadgeColor =
    exam.requiresSubscription === SubscriptionTier.premium
      ? 'bg-amber-500'
      : exam.requiresSubscription === SubscriptionTier.basic
        ? 'bg-orange-500'
        : 'bg-green-500';

  const handleAction = () => {
    if (isCompleted) {
      navigate({ to: '/exams/results/$attemptId', params: { attemptId: attempt.id.toString() } });
    } else {
      navigate({ to: '/exams/$examId/take', params: { examId: exam.id.toString() } });
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex flex-wrap gap-2 mb-2">
          <Badge className={examTypeColor + ' capitalize'}>{exam.examType}</Badge>
          {exam.requiresSubscription !== SubscriptionTier.free && (
            <Badge className={tierBadgeColor}>
              <Lock className="mr-1 h-3 w-3" />
              {exam.requiresSubscription}
            </Badge>
          )}
          {isCompleted && (
            <Badge variant="outline" className="bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400">
              <CheckCircle2 className="mr-1 h-3 w-3" />
              Completed
            </Badge>
          )}
        </div>
        <CardTitle className="text-xl">{exam.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{exam.description}</p>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center text-muted-foreground">
            <Calendar className="mr-2 h-4 w-4" />
            {format(new Date(Number(exam.scheduledDate) / 1000000), 'MMM dd, yyyy')}
          </div>
          <div className="flex items-center text-muted-foreground">
            <Clock className="mr-2 h-4 w-4" />
            {Number(exam.duration)} seconds
          </div>
          <div className="flex items-center text-muted-foreground">
            <Award className="mr-2 h-4 w-4" />
            {Number(exam.totalMarks)} marks
          </div>
          <div className="flex items-center text-muted-foreground">
            {exam.questions.length} questions
          </div>
        </div>

        {isCompleted && attempt && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium">
              Score: {Number(attempt.score)} / {Number(exam.totalMarks)}
            </p>
          </div>
        )}

        <Button onClick={handleAction} className="w-full">
          {isCompleted ? 'View Results' : 'Start Exam'}
        </Button>
      </CardContent>
    </Card>
  );
}
