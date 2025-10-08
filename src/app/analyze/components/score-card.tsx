'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Accessibility, Gauge, LineChart, ShieldCheck } from 'lucide-react';
import React from 'react';
import { Label, PolarGrid, RadialBar, RadialBarChart } from 'recharts';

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
  const chartData = [{ name: title, value: score, fill: 'hsl(var(--primary))' }];
  const categoryId = title.toLowerCase().replace(/\s/g, '-');
  
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">{title}</CardTitle>
        <div className="text-muted-foreground">{iconMap[categoryId] || null}</div>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center pt-4">
        <ChartContainer
          config={{
            value: {
              label: 'Score',
            },
          }}
          className="mx-auto aspect-square h-full w-full"
        >
          <RadialBarChart
            data={chartData}
            startAngle={90}
            endAngle={-270}
            innerRadius="70%"
            outerRadius="100%"
            barSize={12}
            cy="50%"
            domain={[0, 100]}
          >
            <PolarGrid
              gridType="circle"
              radialLines={false}
              stroke="none"
              className="fill-muted"
            />
            <RadialBar dataKey="value" background cornerRadius={5} />
            <Label
              content={({ viewBox }) => {
                if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                  return (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className="fill-foreground text-4xl font-bold"
                      >
                        {score.toLocaleString()}
                      </tspan>
                    </text>
                  );
                }
                return null;
              }}
            />
             <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel nameKey="name" />}
            />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
