'use client';

import { useState, useEffect } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

const TIER_LIMITS = {
    free: { analyses: 1, simplifications: 1 },
    basic: { analyses: 25, simplifications: 25 },
    pro: { analyses: 100, simplifications: Infinity },
    enterprise: { analyses: Infinity, simplifications: Infinity },
};

type Tier = keyof typeof TIER_LIMITS;

interface UsageState {
  tier: Tier;
  count: {
    analyses: number;
    simplifications: number;
  };
  limit: {
    analyses: number;
    simplifications: number;
  };
}

export function useUserUsage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [usage, setUsage] = useState<UsageState>({
    tier: 'free',
    count: { analyses: 0, simplifications: 0 },
    limit: TIER_LIMITS.free,
  });
  const [isUsageLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !firestore) {
      setIsLoading(false);
      return;
    }

    const userRef = doc(firestore, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        const tier = (data.tier as Tier) || 'free';
        const limits = TIER_LIMITS[tier] || TIER_LIMITS.free;
        const today = new Date().toISOString().split('T')[0];
        const lastUsageDate = data.lastUsageDate;

        let analysesToday = 0;
        let simplificationsToday = 0;
        
        if(lastUsageDate === today) {
            analysesToday = data.analysesToday || 0;
            simplificationsToday = data.simplificationsToday || 0;
        }

        setUsage({
          tier,
          count: {
            analyses: analysesToday,
            simplifications: simplificationsToday,
          },
          limit: limits,
        });
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user, firestore]);

  const limitReached = {
    analyses: usage.count.analyses >= usage.limit.analyses,
    simplifications: usage.count.simplifications >= usage.limit.simplifications,
  };

  return { usage, isUsageLoading, limitReached, tier: usage.tier };
}
