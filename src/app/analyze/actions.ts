'use server';

import { simplifySEOExplanations } from '@/ai/flows/simplify-seo-explanations';
import { AnalysisResult, AnalysisState, CategoryScore, Recommendation } from '@/lib/types';
import { z } from 'zod';

const UrlSchema = z.string().url({ message: 'Please enter a valid URL.' });

export async function analyzeUrl(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  const apiKey = process.env.GOOGLE_PAGESPEED_API_KEY;

  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    const errorMessage = 'The Google PageSpeed API key is missing. Please add it to the .env file in your project to continue.';
    console.error(errorMessage);
    return { error: errorMessage };
  }

  const urlToAnalyze = formData.get('url') as string;
  const validation = UrlSchema.safeParse(urlToAnalyze);

  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  const validatedUrl = validation.data;
  const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
    validatedUrl
  )}&key=${apiKey}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO`;

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      const errorData = await response.json();
      console.error('PageSpeed API Error:', errorData);
      return { error: `Failed to analyze URL. Status: ${response.status}. ${errorData.error.message}` };
    }

    const data = await response.json();
    const lighthouseResult = data.lighthouseResult;

    const categoryScores: CategoryScore[] = Object.values(lighthouseResult.categories).map((category: any) => ({
      id: category.id,
      title: category.title,
      score: Math.round(category.score * 100),
    }));

    const overallScore = Math.round(
      categoryScores.reduce((acc, cat) => acc + cat.score, 0) / categoryScores.length
    );

    const audits = lighthouseResult.audits;
    const failedAudits: Recommendation[] = Object.values(audits)
      .filter((audit: any) => audit.score !== null && audit.score < 1 && audit.details)
      .map((audit: any) => ({
        id: audit.id,
        title: audit.title,
        description: audit.description,
      }));

    const simplifiedRecommendations = await Promise.all(
        failedAudits.map(async (audit) => {
            try {
                const result = await simplifySEOExplanations({ text: audit.description });
                return {
                    ...audit,
                    simplifiedDescription: result.simplifiedText,
                };
            } catch (e) {
                console.error('Failed to simplify text for audit:', audit.id, e);
                return {
                    ...audit,
                    simplifiedDescription: "Couldn't simplify this explanation, but here's the original: " + audit.description,
                };
            }
        })
    );

    const result: AnalysisResult = {
      overallScore,
      categoryScores,
      recommendations: simplifiedRecommendations,
    };

    return { result };
  } catch (error) {
    console.error('Error analyzing URL:', error);
    return { error: 'An unexpected error occurred during analysis.' };
  }
}
