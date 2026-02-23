import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface QuestionPaletteProps {
  totalQuestions: number;
  currentQuestion: number;
  answeredQuestions: number[];
  markedQuestions: number[];
  onQuestionClick: (index: number) => void;
}

export default function QuestionPalette({
  totalQuestions,
  currentQuestion,
  answeredQuestions,
  markedQuestions,
  onQuestionClick,
}: QuestionPaletteProps) {
  const getButtonVariant = (index: number) => {
    if (index === currentQuestion) return 'default';
    if (markedQuestions.includes(index)) return 'outline';
    if (answeredQuestions.includes(index)) return 'secondary';
    return 'ghost';
  };

  const getButtonClassName = (index: number) => {
    if (index === currentQuestion) return 'bg-blue-600 hover:bg-blue-700';
    if (markedQuestions.includes(index)) return 'border-amber-500 text-amber-700 dark:text-amber-400';
    if (answeredQuestions.includes(index)) return 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400';
    return '';
  };

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle className="text-lg">Question Palette</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: totalQuestions }, (_, i) => (
            <Button
              key={i}
              variant={getButtonVariant(i)}
              size="sm"
              onClick={() => onQuestionClick(i)}
              className={getButtonClassName(i)}
            >
              {i + 1}
            </Button>
          ))}
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-green-100 dark:bg-green-950/30 border" />
            <span>Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded border-2 border-amber-500" />
            <span>Marked for Review</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-muted border" />
            <span>Not Visited</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-blue-600" />
            <span>Current</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
