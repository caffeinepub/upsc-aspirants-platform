import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetVisibleNewsUpdates } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Calendar, Tag, Lock } from 'lucide-react';
import { format } from 'date-fns';
import { SubscriptionTier } from '../backend';

export default function UpdateDetail() {
  const { updateId } = useParams({ strict: false });
  const navigate = useNavigate();
  const { data: updates, isLoading, error } = useGetVisibleNewsUpdates();

  const update = updates?.find((u) => u.id.toString() === updateId);

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load update. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-32" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4 mb-4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!update) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate({ to: '/daily-updates' })}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Updates
        </Button>
        <Alert>
          <AlertDescription>Update not found or you don't have access to view it.</AlertDescription>
        </Alert>
      </div>
    );
  }

  const tierBadgeColor =
    update.requiresSubscription === SubscriptionTier.premium
      ? 'bg-amber-500'
      : update.requiresSubscription === SubscriptionTier.basic
        ? 'bg-orange-500'
        : 'bg-green-500';

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate({ to: '/daily-updates' })}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Updates
      </Button>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="outline" className="capitalize">
              <Tag className="mr-1 h-3 w-3" />
              {update.category}
            </Badge>
            {update.requiresSubscription !== SubscriptionTier.free && (
              <Badge className={tierBadgeColor}>
                <Lock className="mr-1 h-3 w-3" />
                {update.requiresSubscription}
              </Badge>
            )}
          </div>
          <CardTitle className="text-3xl">{update.title}</CardTitle>
          <div className="flex items-center text-sm text-muted-foreground mt-2">
            <Calendar className="mr-2 h-4 w-4" />
            {format(new Date(Number(update.publicationDate) / 1000000), 'MMMM dd, yyyy')}
          </div>
        </CardHeader>
        <CardContent>
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <p className="whitespace-pre-wrap text-foreground leading-relaxed">{update.content}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
