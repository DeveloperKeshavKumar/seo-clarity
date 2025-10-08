'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useUserUsage } from '@/hooks/use-user-usage';
import { useUser } from '@/firebase';
import { Infinity } from 'lucide-react';

function LoadingSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                </div>
            </CardContent>
        </Card>
    )
}

export default function UsageSummary() {
    const { user, isUserLoading } = useUser();
    const { usage, isUsageLoading: isUsageHookLoading } = useUserUsage();

    if (isUserLoading || isUsageHookLoading) {
        return <LoadingSkeleton />;
    }

    if (!user) {
        return null;
    }

    const { count, limit, tier } = usage;
    const analysisPercentage = limit.analyses === Infinity ? 100 : (count.analyses / limit.analyses) * 100;
    const simplificationPercentage = limit.simplifications === Infinity ? 100 : (count.simplifications / limit.simplifications) * 100;

    const renderLimit = (limitValue: number | typeof Infinity) => {
        return limitValue === Infinity ? <Infinity className="w-4 h-4 inline" /> : limitValue;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Daily Usage</CardTitle>
                <CardDescription>
                    You are on the <span className="font-semibold text-primary">{tier}</span> plan. 
                    Your usage resets daily.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-medium">Website Analyses</h4>
                        <p className="text-sm text-muted-foreground">
                            {count.analyses} / {renderLimit(limit.analyses)} used
                        </p>
                    </div>
                    <Progress value={analysisPercentage} aria-label={`${analysisPercentage.toFixed(0)}% of analysis limit used`} />
                </div>
                 <div>
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-medium">AI Explanations</h4>
                        <p className="text-sm text-muted-foreground">
                            {count.simplifications} / {renderLimit(limit.simplifications)} used
                        </p>
                    </div>
                    <Progress value={simplificationPercentage} aria-label={`${simplificationPercentage.toFixed(0)}% of AI explanation limit used`} />
                </div>
            </CardContent>
        </Card>
    );
}
