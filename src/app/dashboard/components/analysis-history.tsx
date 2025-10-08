'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LogIn, Monitor, Smartphone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Analysis } from '@/lib/types';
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
                <CardDescription>A list of your recent website analyses.</CardDescription>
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
        return collection(firestore, 'users', user.uid, 'analyses');
    }, [user, firestore]);

    const { data: analyses, isLoading } = useCollection<Analysis>(analysesQuery);

    if (isUserLoading) {
        return <LoadingSkeleton />;
    }

    if (!user) {
        return <AuthWall />;
    }

    if (isLoading) {
        return <LoadingSkeleton />;
    }
    
    const sortedAnalyses = analyses
        ? [...analyses]
            .filter(a => a.analysisDate && !isNaN(new Date(a.analysisDate).getTime()))
            .sort((a, b) => new Date(b.analysisDate).getTime() - new Date(a.analysisDate).getTime())
        : [];


    return (
        <Card>
            <CardHeader>
                <CardTitle>Analysis History</CardTitle>
                <CardDescription>A list of your recent website analyses.</CardDescription>
            </CardHeader>
            <CardContent>
                {sortedAnalyses.length > 0 ? (
                   <Accordion type="single" collapsible className="w-full">
                        {sortedAnalyses.map((analysis) => (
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
                                        <h4 className="flex items-center gap-2 font-semibold"><Smartphone /> Mobile Analysis</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                            {analysis.mobile.categoryScores.map((category) => (
                                                <ScoreCard key={category.id} title={category.title} score={category.score} />
                                            ))}
                                        </div>
                                   </div>
                                   <div className="space-y-4">
                                        <h4 className="flex items-center gap-2 font-semibold"><Monitor /> Desktop Analysis</h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                            {analysis.desktop.categoryScores.map((category) => (
                                                <ScoreCard key={category.id} title={category.title} score={category.score} />
                                            ))}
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
