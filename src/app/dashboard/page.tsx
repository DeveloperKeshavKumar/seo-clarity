'use client';

import { useUser } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { LogIn } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import AnalysisHistory from './components/analysis-history';
import RecentAnalysis from './components/recent-analysis';
import UsageSummary from './components/usage-summary';

function AuthWall() {
    const router = useRouter();
    const handleSignIn = () => {
        router.push('/login');
    };

    return (
        <div className="container mx-auto px-4 py-8 md:py-16">
             <div className="max-w-3xl mx-auto mt-8">
                <Card>
                    <CardHeader className="items-center text-center">
                        <CardTitle>Authentication Required</CardTitle>
                        <CardDescription>Please log in to view your dashboard.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <Button onClick={handleSignIn}>
                            <LogIn className="mr-2 h-4 w-4" />
                            Login
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8 md:py-16">
            <div className="max-w-3xl mx-auto text-center">
                <Skeleton className="h-12 w-2/3 mx-auto" />
                <Skeleton className="h-6 w-3/4 mx-auto mt-4" />
            </div>
            <div className="max-w-3xl mx-auto mt-8 space-y-8">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
      </div>
    )
}

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return <LoadingSkeleton />;
  }

  if (!user) {
    return <AuthWall />;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Your Dashboard</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Review your usage, see your latest report, and view past analyses.
        </p>
      </div>
      <div className="max-w-3xl mx-auto mt-8 space-y-8">
        <UsageSummary />
        <RecentAnalysis />
        <AnalysisHistory />
      </div>
    </div>
  );
}
