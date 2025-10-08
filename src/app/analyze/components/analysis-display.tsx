'use client';

import { AnalysisResult, Strategy } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScoreCard } from './score-card';
import RecommendationItem from './recommendation-item';
import { Separator } from '@/components/ui/separator';

interface AnalysisDisplayProps {
  result: AnalysisResult;
  strategy: Strategy;
}

export default function AnalysisDisplay({ result, strategy }: AnalysisDisplayProps) {
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="text-center">
            <CardDescription>Analysis for</CardDescription>
            <CardTitle className="text-xl md:text-2xl font-bold text-primary break-all">{result.url}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-sm text-muted-foreground">All scores are based on a {strategy} performance analysis.</p>
        </CardContent>
      </Card>
      <Card className="text-center">
        <CardHeader>
          <CardDescription>Overall SEO Score ({strategy})</CardDescription>
          <CardTitle className="text-7xl font-bold text-primary">{result.overallScore}</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">Based on an average of key performance metrics.</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {result.categoryScores.map((category) => (
          <ScoreCard key={category.id} title={category.title} score={category.score} />
        ))}
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Actionable Recommendations</CardTitle>
            <CardDescription>Improve your score by addressing these issues, starting from the top.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {result.recommendations.length > 0 ? (
                result.recommendations.map((rec, index) => (
                    <div key={rec.id}>
                        <RecommendationItem recommendation={rec} strategy={strategy} />
                        {index < result.recommendations.length - 1 && <Separator className="mt-4" />}
                    </div>
                ))
            ) : (
                <p className="text-center text-muted-foreground py-8">
                    Congratulations! We couldn&apos;t find any major issues to address.
                </p>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
