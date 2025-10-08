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
import { useFirestore, useUser } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useUserUsage } from '@/hooks/use-user-usage';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const initialState: AnalysisState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  const { limitReached, usage } = useUserUsage();

  const isDisabled = pending || limitReached.analyses;
  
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
          Analyze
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
                    <p>You&apos;ve reached your daily limit of {usage.limit.analyses} analysis.</p>
                </TooltipContent>
            )}
        </Tooltip>
    </TooltipProvider>
  )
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

export default function UrlFormWrapper() {
  const [state, formAction] = useActionState(analyzeUrl, initialState);
  const [strategy, setStrategy] = useState<Strategy>('mobile');
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const resultForStrategy = state.result ? state.result[strategy] : null;

  useEffect(() => {
    if (state.result && user && firestore) {
      const { mobile, desktop } = state.result;
      const analysisRef = collection(firestore, 'users', user.uid, 'analyses');
      addDoc(analysisRef, {
          userId: user.uid,
          url: mobile.url,
          analysisDate: serverTimestamp(),
          mobile: {
            overallScore: mobile.overallScore,
            categoryScores: mobile.categoryScores,
          },
          desktop: {
            overallScore: desktop.overallScore,
            categoryScores: desktop.categoryScores,
          },
      }).catch(error => {
          console.error("Failed to save analysis to Firestore:", error);
      });
    }
  }, [state.result, user, firestore]);

  if (isUserLoading) {
    return <LoadingSkeleton />;
  }

  if (!user) {
    return <AuthWall />;
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="p-6">
          <form action={formAction} className="flex flex-col md:flex-row gap-4">
            <Input
              type="url"
              name="url"
              placeholder="https://example.com"
              required
              className="flex-grow"
              defaultValue={state.result?.mobile.url}
            />
            <input type="hidden" name="userId" value={user.uid} />
            <SubmitButton />
          </form>
        </CardContent>
      </Card>
      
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
    </div>
  );
}
