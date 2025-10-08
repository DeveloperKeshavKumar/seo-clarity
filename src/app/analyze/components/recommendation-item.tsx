'use client';

import { Recommendation } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AlertCircle, Sparkles } from 'lucide-react';
import { useState, useTransition } from 'react';
import { simplifyAction } from '../actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

interface RecommendationItemProps {
  recommendation: Recommendation;
}

export default function RecommendationItem({ recommendation }: RecommendationItemProps) {
  const [simplifiedDescription, setSimplifiedDescription] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSimplification = () => {
    if (simplifiedDescription) return; // Don't simplify if already done
    startTransition(async () => {
      const result = await simplifyAction(recommendation.description);
      if ('simplifiedText' in result) {
        setSimplifiedDescription(result.simplifiedText);
      } else {
        // In case of error, show the original description as fallback
        setSimplifiedDescription(recommendation.description);
      }
    });
  };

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
          
          <Button variant="outline" size="sm" onClick={handleSimplification} disabled={isPending}>
            <Sparkles className="w-4 h-4 mr-2" />
            {isPending ? "Simplifying..." : (simplifiedDescription ? "AI Explanation" : "Explain with AI")}
          </Button>

          {simplifiedDescription && (
            <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-2 rounded-md border border-dashed p-4">
                <h4 className="flex items-center gap-2 font-semibold text-foreground not-prose">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Simplified Explanation
                </h4>
                {isPending && !simplifiedDescription ? (
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                    </div>
                ) : (
                    <p>{simplifiedDescription}</p>
                )}
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
