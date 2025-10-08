'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LogIn } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AnalysisSummary } from '@/lib/types';
import { ScoreCard } from '@/app/analyze/components/score-card';

function AuthWall() {
    const router = useRouter();
    const handleSignIn = () => {
        router.push('/login');
    };

    return (
        <Card>
            <CardHeader className="items-center text-center">
                <CardTitle>Authentication Required</CardTitle>
                <CardDescription>Please log in to view your analysis history.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
                <Button onClick={handleSignIn}>
                    <LogIn className="mr-2 h-4 w-4" />
                    Login
                </Button>
            </CardContent>
        </Card>
    );
}

function LoadingSkeleton() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Analysis History</CardTitle>
                <CardDescription>A list of your past website analyses.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            </CardContent>
        </Card>
    );
}

export default function AnalysisHistory() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const analysesQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        // Query to get the last 10 analyses, sorted by date.
        return query(
            collection(firestore, 'users', user.uid, 'analyses'), 
            orderBy('analysisDate', 'desc'),
            limit(10)
        );
    }, [user, firestore]);

    const { data: analyses, isLoading } = useCollection<AnalysisSummary>(analysesQuery);

    if (isUserLoading) {
        return <LoadingSkeleton />;
    }

    if (!user) {
        return <AuthWall />;
    }

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Analysis History</CardTitle>
                <CardDescription>A summary of your most recent analyses.</CardDescription>
            </CardHeader>
            <CardContent>
                {analyses && analyses.length > 0 ? (
                   <Accordion type="single" collapsible className="w-full">
                        {analyses.map((analysis) => (
                             <AccordionItem value={analysis.id} key={analysis.id}>
                                <AccordionTrigger>
                                    <div className="flex flex-col md:flex-row justify-between w-full pr-4 text-left">
                                        <span className="font-medium break-all">{analysis.url}</span>
                                        <span className="text-sm text-muted-foreground mt-1 md:mt-0">
                                            {format(new Date(analysis.analysisDate), "MMM d, yyyy 'at' h:mm a")}
                                        </span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="space-y-6 pt-4">
                                   <div className="space-y-4">
                                        <div className="flex justify-around text-center">
                                            <div>
                                                <p className="text-sm text-muted-foreground">Mobile Score</p>
                                                <p className="text-4xl font-bold">{analysis.mobile.overallScore}</p>
                                            </div>
                                             <div>
                                                <p className="text-sm text-muted-foreground">Desktop Score</p>
                                                <p className="text-4xl font-bold">{analysis.desktop.overallScore}</p>
                                            </div>
                                        </div>
                                   </div>
                                </AccordionContent>
                             </AccordionItem>
                        ))}
                   </Accordion>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">You haven&apos;t analyzed any websites yet.</p>
                        <Button variant="link" asChild className="mt-2">
                           <a href="/analyze">Analyze your first site</a>
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
