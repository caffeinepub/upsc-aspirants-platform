import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Tag, Lock } from 'lucide-react';
import { format } from 'date-fns';
import { NewsUpdate, SubscriptionTier } from '../backend';

interface UpdateCardProps {
  update: NewsUpdate;
}

export default function UpdateCard({ update }: UpdateCardProps) {
  const navigate = useNavigate();

  const tierBadgeColor =
    update.requiresSubscription === SubscriptionTier.premium
      ? 'bg-amber-500'
      : update.requiresSubscription === SubscriptionTier.basic
        ? 'bg-orange-500'
        : 'bg-green-500';

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-amber-500"
      onClick={() => navigate({ to: '/daily-updates/$updateId', params: { updateId: update.id.toString() } })}
    >
      <CardHeader>
        <div className="flex flex-wrap gap-2 mb-2">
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
        <CardTitle className="text-xl">{update.title}</CardTitle>
        <div className="flex items-center text-sm text-muted-foreground">
          <Calendar className="mr-2 h-4 w-4" />
          {format(new Date(Number(update.publicationDate) / 1000000), 'MMMM dd, yyyy')}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground line-clamp-3">{update.content}</p>
      </CardContent>
    </Card>
  );
}
