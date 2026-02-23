import { useState } from 'react';
import { useGetAvailableExams, useGetMyExamAttempts } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import ExamCard from '../components/ExamCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Calendar } from 'lucide-react';

export default function ExamListing() {
  const { identity } = useInternetIdentity();
  const { data: exams, isLoading: examsLoading, error: examsError } = useGetAvailableExams();
  const { data: attempts, isLoading: attemptsLoading } = useGetMyExamAttempts();
  const [examType, setExamType] = useState<string>('all');

  const isAuthenticated = !!identity;

  if (examsError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load exams. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  const weeklyExams = exams?.filter((e) => e.examType.toLowerCase() === 'weekly') || [];
  const monthlyExams = exams?.filter((e) => e.examType.toLowerCase() === 'monthly') || [];

  const displayExams =
    examType === 'weekly' ? weeklyExams : examType === 'monthly' ? monthlyExams : exams || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
          <Trophy className="h-5 w-5 text-orange-600 dark:text-orange-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Exams</h1>
          <p className="text-muted-foreground">Test your knowledge with weekly and monthly assessments</p>
        </div>
      </div>

      <Tabs value={examType} onValueChange={setExamType}>
        <TabsList>
          <TabsTrigger value="all">All Exams</TabsTrigger>
          <TabsTrigger value="weekly">
            <Calendar className="mr-2 h-4 w-4" />
            Weekly
          </TabsTrigger>
          <TabsTrigger value="monthly">
            <Calendar className="mr-2 h-4 w-4" />
            Monthly
          </TabsTrigger>
        </TabsList>

        <TabsContent value={examType} className="mt-6">
          {examsLoading || attemptsLoading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-3 p-6 border rounded-lg">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ))}
            </div>
          ) : displayExams.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {displayExams.map((exam) => {
                const attempt = isAuthenticated
                  ? attempts?.find((a) => a.examId === exam.id)
                  : undefined;
                return <ExamCard key={exam.id.toString()} exam={exam} attempt={attempt} />;
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No exams available at the moment.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
