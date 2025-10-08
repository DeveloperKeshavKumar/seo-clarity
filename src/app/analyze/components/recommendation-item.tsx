'use client';

import { Recommendation } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AlertCircle, CheckCircle, Sparkles } from 'lucide-react';

interface RecommendationItemProps {
  recommendation: Recommendation;
}

export default function RecommendationItem({ recommendation }: RecommendationItemProps) {
  return (
    <Accordion type="single" collapsible>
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
            <p>{recommendation.simplifiedDescription}</p>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
