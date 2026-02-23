import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Crown } from 'lucide-react';
import { SubscriptionTier } from '../backend';

interface SubscriptionTierCardProps {
  tier: SubscriptionTier;
  name: string;
  description: string;
  features: string[];
  price?: string;
  currentTier: SubscriptionTier;
  onActivate: (tier: SubscriptionTier) => void;
  isActivating: boolean;
}

export default function SubscriptionTierCard({
  tier,
  name,
  description,
  features,
  price,
  currentTier,
  onActivate,
  isActivating,
}: SubscriptionTierCardProps) {
  const isCurrent = tier === currentTier;
  const isPremium = tier === SubscriptionTier.premium;

  const tierOrder = { 
    [SubscriptionTier.free]: 0, 
    [SubscriptionTier.basic]: 1, 
    [SubscriptionTier.premium]: 2 
  };
  const canUpgrade = tierOrder[tier] > tierOrder[currentTier];

  return (
    <Card className={`relative ${isPremium ? 'border-amber-500 border-2' : ''} ${isCurrent ? 'ring-2 ring-green-500' : ''}`}>
      {isPremium && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-amber-500 hover:bg-amber-600">
            <Crown className="mr-1 h-3 w-3" />
            Most Popular
          </Badge>
        </div>
      )}
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-2xl">{name}</CardTitle>
          {isCurrent && (
            <Badge variant="outline" className="bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400">
              Current Plan
            </Badge>
          )}
        </div>
        <CardDescription>{description}</CardDescription>
        {price && <p className="text-3xl font-bold mt-4">{price}</p>}
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2">
              <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>

        <Button
          onClick={() => onActivate(tier)}
          disabled={isCurrent || isActivating || !canUpgrade}
          className={`w-full ${isPremium ? 'bg-amber-600 hover:bg-amber-700' : ''}`}
        >
          {isCurrent ? 'Current Plan' : canUpgrade ? (isActivating ? 'Activating...' : 'Upgrade') : 'Downgrade'}
        </Button>
      </CardContent>
    </Card>
  );
}
