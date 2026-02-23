import { SubscriptionTier } from '../backend';

const tierOrder: Record<SubscriptionTier, number> = {
  [SubscriptionTier.free]: 0,
  [SubscriptionTier.basic]: 1,
  [SubscriptionTier.premium]: 2,
};

export function hasSubscriptionAccess(userTier: SubscriptionTier, requiredTier: SubscriptionTier): boolean {
  return tierOrder[userTier] >= tierOrder[requiredTier];
}

export function getTierName(tier: SubscriptionTier): string {
  const names: Record<SubscriptionTier, string> = {
    [SubscriptionTier.free]: 'Free',
    [SubscriptionTier.basic]: 'Basic',
    [SubscriptionTier.premium]: 'Premium',
  };
  return names[tier];
}

export function compareTiers(tier1: SubscriptionTier, tier2: SubscriptionTier): number {
  return tierOrder[tier1] - tierOrder[tier2];
}
