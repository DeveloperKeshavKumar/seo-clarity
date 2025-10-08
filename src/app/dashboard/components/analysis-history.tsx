'use client';

import { useMemo } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LogIn } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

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
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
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

    const { data: analyses, isLoading } = useCollection<{ url: string; analysisDate: string }>(analysesQuery);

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
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Website URL</TableHead>
                                <TableHead className="text-right">Date Analyzed</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedAnalyses.map((analysis) => (
                                <TableRow key={analysis.id}>
                                    <TableCell className="font-medium break-all">{analysis.url}</TableCell>
                                    <TableCell className="text-right">{format(new Date(analysis.analysisDate), "MMM d, yyyy 'at' h:mm a")}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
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
