'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { analyzeUrl } from '../actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Loader2, Search, Smartphone, Monitor } from 'lucide-react';
import AnalysisDisplay from './analysis-display';
import { Card, CardContent } from '@/components/ui/card';
import { AnalysisState, Strategy } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const initialState: AnalysisState = {};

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
  const [strategy, setStrategy] = useState<Strategy>('mobile');

  const resultForStrategy = state.result ? state.result[strategy] : null;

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
