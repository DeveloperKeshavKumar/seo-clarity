'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { analyzeUrl } from '../actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Loader2, Search } from 'lucide-react';
import AnalysisDisplay from './analysis-display';
import { Card, CardContent } from '@/components/ui/card';

const initialState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="w-full md:w-auto">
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
}

export default function UrlFormWrapper() {
  const [state, formAction] = useActionState(analyzeUrl, initialState);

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
            />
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
         <div className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
            <AnalysisDisplay result={state.result} />
        </div>
      )}
    </div>
  );
}
