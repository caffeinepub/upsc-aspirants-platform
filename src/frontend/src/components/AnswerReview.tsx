import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { Exam, ExamAttempt } from '../backend';

interface AnswerReviewProps {
  exam: Exam;
  attempt: ExamAttempt;
}

export default function AnswerReview({ exam, attempt }: AnswerReviewProps) {
  return (
    <div className="space-y-4">
      {exam.questions.map((question, index) => {
        const userAnswer = Number(attempt.responses[index]);
        const correctAnswer = Number(question.correctAnswer);
        const isCorrect = userAnswer === correctAnswer;

        return (
          <Card key={index} className={isCorrect ? 'border-green-200 dark:border-green-900/30' : 'border-red-200 dark:border-red-900/30'}>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">Question {index + 1}</Badge>
                    {isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                  <p className="font-medium mb-3">{question.questionText}</p>
                </div>
              </div>

              <div className="space-y-2">
                {question.options.map((option, optIndex) => {
                  const isUserAnswer = optIndex === userAnswer;
                  const isCorrectAnswer = optIndex === correctAnswer;

                  let className = 'p-3 rounded-lg border ';
                  if (isCorrectAnswer) {
                    className += 'bg-green-50 dark:bg-green-950/20 border-green-500';
                  } else if (isUserAnswer && !isCorrect) {
                    className += 'bg-red-50 dark:bg-red-950/20 border-red-500';
                  } else {
                    className += 'bg-muted';
                  }

                  return (
                    <div key={optIndex} className={className}>
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        <div className="flex gap-2">
                          {isUserAnswer && (
                            <Badge variant="outline" className="text-xs">
                              Your Answer
                            </Badge>
                          )}
                          {isCorrectAnswer && (
                            <Badge className="bg-green-600 text-xs">Correct</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
