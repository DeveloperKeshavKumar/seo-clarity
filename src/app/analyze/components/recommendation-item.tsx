'use client';

import { Recommendation } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AlertCircle, Sparkles } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { simplifyAction } from '../actions';
import { Skeleton } from '@/components/ui/skeleton';

interface RecommendationItemProps {
  recommendation: Recommendation;
}

export default function RecommendationItem({ recommendation }: RecommendationItemProps) {
  const [simplifiedDescription, setSimplifiedDescription] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSimplification = () => {
    startTransition(async () => {
      const result = await simplifyAction(recommendation.description);
      if ('simplifiedText' in result) {
        setSimplifiedDescription(result.simplifiedText);
      } else {
        // Handle error case, maybe show original text
        setSimplifiedDescription(recommendation.description);
      }
    });
  };

  return (
    <Accordion type="single" collapsible onValueChange={ (value) => {
        if(value && !simplifiedDescription){
            handleSimplification();
        }
    }}>
      <AccordionItem value={recommendation.id}>
        <AccordionTrigger className="text-left hover:no-underline">
          <div className="flex items-start gap-4">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-1" />
            <span className="flex-grow font-medium">{recommendation.title}</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="pl-9">
          <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-2">
            <h4 className="flex items-center gap-2 font-semibold text-foreground">
              <Sparkles className="w-4 h-4 text-primary" />
              Simplified Explanation
            </h4>
            {isPending ? (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
            ) : (
                <p>{simplifiedDescription}</p>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
