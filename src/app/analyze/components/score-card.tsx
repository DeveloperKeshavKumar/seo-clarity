'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accessibility, Gauge, LineChart, ShieldCheck } from 'lucide-react';
import React from 'react';

interface ScoreCardProps {
  title: string;
  score: number;
}

const iconMap: { [key: string]: React.ReactNode } = {
  'performance': <Gauge className="w-6 h-6" />,
  'accessibility': <Accessibility className="w-6 h-6" />,
  'best-practices': <ShieldCheck className="w-6 h-6" />,
  'seo': <LineChart className="w-6 h-6" />,
};

export function ScoreCard({ title, score }: ScoreCardProps) {
  const categoryId = title.toLowerCase().replace(/\s/g, '-');
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">{title}</CardTitle>
        <div className="text-muted-foreground">{iconMap[categoryId] || null}</div>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center pt-4">
        <div className="relative h-32 w-32">
          <svg className="h-full w-full" viewBox="0 0 120 120">
            <circle
              className="text-muted"
              strokeWidth="12"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="60"
              cy="60"
            />
            <circle
              className="text-primary"
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="60"
              cy="60"
              transform="rotate(-90 60 60)"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-foreground">
            {score}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
