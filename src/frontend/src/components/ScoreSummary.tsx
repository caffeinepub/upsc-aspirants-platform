import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Trophy, Clock, Target, TrendingUp } from 'lucide-react';

interface ScoreSummaryProps {
  score: number;
  totalMarks: number;
  timeTaken: number;
  examTitle: string;
}

export default function ScoreSummary({ score, totalMarks, timeTaken, examTitle }: ScoreSummaryProps) {
  const percentage = (score / totalMarks) * 100;
  const isPassed = percentage >= 40;

  const minutes = Math.floor(timeTaken / 60);
  const seconds = timeTaken % 60;

  return (
    <Card className="border-2 border-amber-200 dark:border-amber-900/30">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center gap-2">
          <Trophy className="h-6 w-6 text-amber-600" />
          {examTitle} - Results
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-muted rounded-lg">
            <Target className="h-8 w-8 mx-auto mb-2 text-amber-600" />
            <p className="text-3xl font-bold">{score}</p>
            <p className="text-sm text-muted-foreground">Score</p>
          </div>

          <div className="text-center p-4 bg-muted rounded-lg">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <p className="text-3xl font-bold">{percentage.toFixed(1)}%</p>
            <p className="text-sm text-muted-foreground">Percentage</p>
          </div>

          <div className="text-center p-4 bg-muted rounded-lg">
            <Clock className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <p className="text-3xl font-bold">
              {minutes}:{String(seconds).padStart(2, '0')}
            </p>
            <p className="text-sm text-muted-foreground">Time Taken</p>
          </div>

          <div className="text-center p-4 bg-muted rounded-lg">
            <div
              className={`h-8 w-8 mx-auto mb-2 rounded-full flex items-center justify-center ${
                isPassed ? 'bg-green-100 dark:bg-green-950/30' : 'bg-red-100 dark:bg-red-950/30'
              }`}
            >
              <span className={isPassed ? 'text-green-600' : 'text-red-600'}>
                {isPassed ? '✓' : '✗'}
              </span>
            </div>
            <p className="text-xl font-bold">{isPassed ? 'Passed' : 'Failed'}</p>
            <p className="text-sm text-muted-foreground">Status</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Overall Performance</span>
            <span className="font-medium">{percentage.toFixed(1)}%</span>
          </div>
          <Progress value={percentage} className="h-3" />
        </div>
      </CardContent>
    </Card>
  );
}
