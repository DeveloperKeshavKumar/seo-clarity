'use client';

import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LogIn, Monitor, Smartphone, PackageOpen, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FullAnalysisReport, Strategy } from '@/lib/types';
import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import AnalysisDisplay from '@/app/analyze/components/analysis-display';

function LoadingSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-40 w-full" />
                </div>
            </CardContent>
        </Card>
    );
}

export default function RecentAnalysis() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const [strategy, setStrategy] = useState<Strategy>('mobile');

    const recentAnalysisRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'recent-analysis', user.uid);
    }, [user, firestore]);

    const { data: analysis, isLoading, error } = useDoc<FullAnalysisReport>(recentAnalysisRef);

    if (isUserLoading) {
        return <LoadingSkeleton />;
    }
    
    // No need for an auth wall here as the parent page already has one.
    if (!user) {
        return null;
    }

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    const resultForStrategy = analysis ? analysis[strategy] : null;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Your Latest Report</CardTitle>
                <CardDescription>This is the full report from your most recent analysis.</CardDescription>
            </CardHeader>
            <CardContent>
                {!analysis && !error && (
                    <div className="text-center py-12">
                        <PackageOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                        <p className="mt-4 text-muted-foreground">You haven&apos;t analyzed a website yet.</p>
                        <Button variant="link" asChild className="mt-2">
                           <a href="/analyze">Run your first analysis</a>
                        </Button>
                    </div>
                )}
                {error && (
                     <div className="text-center py-12 text-destructive">
                        <AlertCircle className="mx-auto h-12 w-12" />
                        <p className="mt-4">Could not load your recent analysis.</p>
                        <p className="text-sm text-muted-foreground">{error.message}</p>
                    </div>
                )}
                {analysis && (
                    <div className="space-y-8">
                        <div className="flex items-center justify-center space-x-2">
                            <Smartphone className={`w-5 h-5 ${strategy === 'mobile' ? 'text-primary' : 'text-muted-foreground'}`} />
                            <Label htmlFor="strategy-switch-recent" className="text-muted-foreground">Mobile</Label>
                            <Switch
                                id="strategy-switch-recent"
                                checked={strategy === 'desktop'}
                                onCheckedChange={(checked) => setStrategy(checked ? 'desktop' : 'mobile')}
                            />
                            <Label htmlFor="strategy-switch-recent" className="text-muted-foreground">Desktop</Label>
                            <Monitor className={`w-5 h-5 ${strategy === 'desktop' ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                        {resultForStrategy && <AnalysisDisplay result={resultForStrategy} strategy={strategy} />}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
