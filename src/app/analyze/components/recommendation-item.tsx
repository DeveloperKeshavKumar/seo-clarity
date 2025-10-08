'use client';

import { Recommendation } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { useState, useTransition } from 'react';
import { simplifyAction } from '../actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import { useUserUsage } from '@/hooks/use-user-usage';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { doc, increment, setDoc, updateDoc } from 'firebase/firestore';

interface RecommendationItemProps {
  recommendation: Recommendation;
}

export default function RecommendationItem({ recommendation }: RecommendationItemProps) {
  const [simplifiedDescription, setSimplifiedDescription] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { user } = useUser();
  const firestore = useFirestore();
  const { usage, limitReached } = useUserUsage();

  const updateUserUsage = () => {
    if (!user || !firestore) return;
    const userRef = doc(firestore, 'users', user.uid);
    const today = new Date().toISOString().split('T')[0];

    const payload = {
        simplificationsToday: increment(1),
        ...(usage.lastUsageDate !== today && { analysesToday: 0, lastUsageDate: today })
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


  const handleSimplification = () => {
    setError(null);
    if (!user) {
      setError("You must be logged in to use this feature.");
      return;
    }
    
    startTransition(async () => {
      const result = await simplifyAction({ simplifiedText: '' }, recommendation.description);
      if ('simplifiedText' in result) {
        setSimplifiedDescription(result.simplifiedText);
        updateUserUsage();
      } else {
        setError(result.error || "An unknown error occurred.");
        setSimplifiedDescription(null);
      }
    });
  };

  const isButtonDisabled = isPending || !user || limitReached.simplifications;

  const button = (
    <Button variant="outline" size="sm" onClick={handleSimplification} disabled={isButtonDisabled}>
        {isPending ? (
            <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Simplifying...
            </>
        ) : (
            <>
                <Sparkles className="w-4 h-4 mr-2" />
                AI Explanation
            </>
        )}
    </Button>
  );

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value={recommendation.id}>
        <AccordionTrigger className="text-left hover:no-underline">
          <div className="flex items-start gap-4">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-1" />
            <span className="flex-grow font-medium">{recommendation.title}</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="pl-9 space-y-4">
          <div 
            className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground"
            dangerouslySetInnerHTML={{ __html: recommendation.description }} 
          />
          
          <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className={isButtonDisabled ? 'inline-block' : ''}>
                        {button}
                    </div>
                </TooltipTrigger>
                {limitReached.simplifications && (
                    <TooltipContent>
                        <p>You&apos;ve reached your daily limit of {usage.limit.simplifications} AI explanation{usage.limit.simplifications > 1 ? 's' : ''}.</p>
                    </TooltipContent>
                )}
                 {!user && (
                    <TooltipContent>
                        <p>Please log in to use the AI Explanation feature.</p>
                    </TooltipContent>
                )}
            </Tooltip>
          </TooltipProvider>

          {isPending && (
              <div className="space-y-2 rounded-md border border-dashed p-4">
                  <h4 className="flex items-center gap-2 font-semibold text-foreground not-prose">
                    <Sparkles className="w-4 h-4 text-primary" />
                    Simplified Explanation
                  </h4>
                  <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                  </div>
              </div>
          )}

          {!isPending && simplifiedDescription && (
            <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-2 rounded-md border border-dashed p-4">
                <h4 className="flex items-center gap-2 font-semibold text-foreground not-prose">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Simplified Explanation
                </h4>
                <p>{simplifiedDescription}</p>
            </div>
          )}

          {!isPending && error && (
            <div className="prose prose-sm dark:prose-invert max-w-none text-destructive space-y-2 rounded-md border border-destructive/50 p-4">
                 <h4 className="flex items-center gap-2 font-semibold not-prose">
                    <AlertCircle className="w-4 h-4" />
                    Simplification Error
                </h4>
                <p>{error}</p>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
