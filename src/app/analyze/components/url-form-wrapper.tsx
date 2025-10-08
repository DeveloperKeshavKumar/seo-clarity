'use client';

import { useActionState, useState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { analyzeUrl } from '../actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Loader2, Search, Smartphone, Monitor, LogIn } from 'lucide-react';
import AnalysisDisplay from './analysis-display';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AnalysisState, Strategy } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { collection, addDoc, doc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { useUserUsage } from '@/hooks/use-user-usage';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const initialState: AnalysisState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  const { limitReached, usage } = useUserUsage();

  const isDisabled = pending || limitReached.analyses;
  const showAttemptsLeft = usage.limit.analyses !== Infinity && usage.limit.analyses - usage.count.analyses <= 0;

  const button = (
    <Button type="submit" disabled={isDisabled} className="w-full md:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <Search className="mr-2 h-4 w-4" />
          Analyze {showAttemptsLeft && `(${usage.limit.analyses - usage.count.analyses} left)`}
        </>
      )}
    </Button>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={isDisabled ? 'inline-block' : ''}>
            {button}
          </div>
        </TooltipTrigger>
        {limitReached.analyses && (
          <TooltipContent>
            <p>You've reached your daily limit of {usage.limit.analyses} analysis.</p>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
}


function AuthWall() {
    const router = useRouter();
    const handleSignIn = () => {
        router.push('/login');
    };

    return (
        <Card>
            <CardHeader className="items-center text-center">
                <CardTitle>Authentication Required</CardTitle>
                <CardDescription>Please log in to analyze your website and get SEO recommendations.</CardDescription>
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
        <div className="space-y-8">
            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <Skeleton className="h-10 flex-grow" />
                        <Skeleton className="h-10 w-full md:w-[110px]" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function AnalysisLoadingSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
        <div className="flex items-center justify-center space-x-2">
            <Skeleton className="h-5 w-5 rounded-full" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-6 w-11 rounded-full" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-5 rounded-full" />
        </div>
        <Card>
            <CardHeader className="text-center">
                <Skeleton className="h-4 w-24 mx-auto" />
                <Skeleton className="h-8 w-1/2 mx-auto" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-4 w-3/4 mx-auto" />
            </CardContent>
        </Card>
        <Card className="text-center">
            <CardHeader>
                <Skeleton className="h-4 w-1/3 mx-auto" />
                <Skeleton className="h-16 w-24 mx-auto" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-4 w-2/3 mx-auto" />
            </CardContent>
        </Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
                <Card key={i}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <Skeleton className="h-5 w-2/3" />
                        <Skeleton className="h-6 w-6" />
                    </CardHeader>
                    <CardContent className="flex-1 flex items-center justify-center pt-4">
                        <Skeleton className="h-32 w-32 rounded-full" />
                    </CardContent>
                </Card>
            ))}
        </div>
    </div>
  );
}

function FormContent({ state }: { state: AnalysisState }) {
  const [strategy, setStrategy] = useState<Strategy>('mobile');
  const { pending } = useFormStatus();

  const resultForStrategy = state.result ? state.result[strategy] : null;

  if (pending) {
    return <AnalysisLoadingSkeleton />;
  }
  
  return (
    <>
      {state.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.result && (
         <div className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 space-y-8">
            
            <div className="flex items-center justify-center space-x-2">
                <Smartphone className={`w-5 h-5 ${strategy === 'mobile' ? 'text-primary' : 'text-muted-foreground'}`} />
                <Label htmlFor="strategy-switch" className="text-muted-foreground">Mobile</Label>
                <Switch
                    id="strategy-switch"
                    checked={strategy === 'desktop'}
                    onCheckedChange={(checked) => setStrategy(checked ? 'desktop' : 'mobile')}
                />
                <Label htmlFor="strategy-switch" className="text-muted-foreground">Desktop</Label>
                <Monitor className={`w-5 h-5 ${strategy === 'desktop' ? 'text-primary' : 'text-muted-foreground'}`} />
            </div>

            {resultForStrategy && <AnalysisDisplay result={resultForStrategy} strategy={strategy} />}
        </div>
      )}
    </>
  )
}

export default function UrlFormWrapper() {
  const [state, formAction] = useActionState(analyzeUrl, initialState);
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { usage, isUsageLoading } = useUserUsage();

  const updateUserUsage = () => {
    if (!user || !firestore) return;
    const userRef = doc(firestore, 'users', user.uid);
    const today = new Date().toISOString().split('T')[0];

    const payload = {
        analysesToday: increment(1),
        ...(usage.lastUsageDate !== today && { simplificationsToday: 0, lastUsageDate: today })
    };

    const docPromise = usage.lastUsageDate === today ? updateDoc(userRef, payload) : setDoc(userRef, payload, { merge: true });

    docPromise.catch(error => {
        const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: usage.lastUsageDate === today ? 'update' : 'write',
            requestResourceData: payload,
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };

  useEffect(() => {
    if (state.result && user && firestore) {
      const { mobile, desktop } = state.result;
      
      // 1. Save the lightweight summary to the history sub-collection
      const historyRef = collection(firestore, 'users', user.uid, 'analyses');
      const summaryData = {
          userId: user.uid,
          url: mobile.url,
          analysisDate: new Date().toISOString(),
          mobile: {
            overallScore: mobile.overallScore,
            categoryScores: mobile.categoryScores,
          },
          desktop: {
            overallScore: desktop.overallScore,
            categoryScores: desktop.categoryScores,
          },
      };
      addDoc(historyRef, summaryData).catch(error => {
          const permissionError = new FirestorePermissionError({
              path: historyRef.path,
              operation: 'create',
              requestResourceData: summaryData,
          });
          errorEmitter.emit('permission-error', permissionError);
      });

      // 2. Save the full report to the top-level recent-analysis collection
      const recentAnalysisRef = doc(firestore, 'recent-analysis', user.uid);
      const fullReportData = {
          ...state.result,
          userId: user.uid,
          url: mobile.url,
          analysisDate: new Date().toISOString(),
      };
      setDoc(recentAnalysisRef, fullReportData).catch(error => {
          const permissionError = new FirestorePermissionError({
              path: recentAnalysisRef.path,
              operation: 'write',
              requestResourceData: fullReportData,
          });
          errorEmitter.emit('permission-error', permissionError);
      });

      // 3. Update the user's daily usage count
      updateUserUsage();
    }
  }, [state.result, user, firestore]);

  if (isUserLoading || isUsageLoading) {
    return <LoadingSkeleton />;
  }

  if (!user) {
    return <AuthWall />;
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="p-6">
          <form action={formAction}>
            <div className="flex flex-col md:flex-row gap-4">
              <Input
                type="url"
                name="url"
                placeholder="https://example.com"
                required
                pattern="https?://.*"
                title="Please enter a valid URL (e.g., https://example.com)"
                className="flex-grow"
                defaultValue={state.result?.mobile.url}
              />
              <SubmitButton />
            </div>
            <div className="mt-8">
              <FormContent state={state} />
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
