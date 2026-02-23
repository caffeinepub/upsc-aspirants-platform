import { useGetMySubscription, useActivateSubscription } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import SubscriptionTierCard from '../components/SubscriptionTierCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Sparkles } from 'lucide-react';
import { SubscriptionTier } from '../backend';

export default function Subscription() {
  const { identity } = useInternetIdentity();
  const { data: subscription, isLoading, error } = useGetMySubscription();
  const activateSubscriptionMutation = useActivateSubscription();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <Alert>
        <AlertDescription>Please log in to manage your subscription.</AlertDescription>
      </Alert>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load subscription information. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  const currentTier = subscription?.tier || SubscriptionTier.free;

  const tiers: Array<{
    tier: SubscriptionTier;
    name: string;
    description: string;
    features: string[];
    price?: string;
  }> = [
    {
      tier: SubscriptionTier.free,
      name: 'Free',
      description: 'Get started with basic features',
      features: [
        'Access to basic daily updates',
        'Limited weekly exams',
        'Basic performance tracking',
        'Community support',
      ],
    },
    {
      tier: SubscriptionTier.basic,
      name: 'Basic',
      description: 'Enhanced learning experience',
      price: '₹499/month',
      features: [
        'All Free features',
        'Access to all daily updates',
        'Unlimited weekly exams',
        'Monthly exam access',
        'Detailed performance analytics',
        'Priority support',
      ],
    },
    {
      tier: SubscriptionTier.premium,
      name: 'Premium',
      description: 'Complete UPSC preparation suite',
      price: '₹999/month',
      features: [
        'All Basic features',
        'Exclusive premium content',
        'Advanced monthly exams',
        'Personalized study plans',
        'One-on-one mentorship sessions',
        'Download study materials',
        '24/7 premium support',
      ],
    },
  ];

  const handleActivate = async (tier: SubscriptionTier) => {
    const expirationDate = tier === SubscriptionTier.free ? null : BigInt(Date.now() * 1000000 + 30 * 24 * 60 * 60 * 1000000000);
    await activateSubscriptionMutation.mutateAsync({ tier, expirationDate });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <Sparkles className="h-5 w-5 text-green-600 dark:text-green-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Subscription Plans</h1>
          <p className="text-muted-foreground">Choose the plan that fits your preparation needs</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {tiers.map((tierInfo) => (
            <SubscriptionTierCard
              key={tierInfo.tier}
              tier={tierInfo.tier}
              name={tierInfo.name}
              description={tierInfo.description}
              features={tierInfo.features}
              price={tierInfo.price}
              currentTier={currentTier}
              onActivate={handleActivate}
              isActivating={activateSubscriptionMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}
