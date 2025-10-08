'use server';

import { simplifySEOExplanations } from '@/ai/flows/simplify-seo-explanations';
import { AnalysisResult, AnalysisState, CategoryScore, Recommendation } from '@/lib/types';
import { z } from 'zod';

const UrlSchema = z.string().url({ message: 'Please enter a valid URL.' });
const TextSchema = z.string();

export async function simplifyAction(text: string): Promise<{ simplifiedText: string } | { error: string }> {
    const validation = TextSchema.safeParse(text);
    if (!validation.success) {
      return { error: 'Invalid text provided for simplification.' };
    }
  
    try {
      const result = await simplifySEOExplanations({ text: validation.data });
      return { simplifiedText: result.simplifiedText };
    } catch (e) {
      console.error('Failed to simplify text:', e);
      // Return the original text if simplification fails
      return { simplifiedText: "Couldn't simplify this explanation, but here's the original: " + text };
    }
}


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
  )}&strategy=mobile&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO`;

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
      .filter((audit: any) => audit.score !== null && audit.score < 1 && audit.details && audit.details.type !== 'debugdata')
      .map((audit: any) => ({
        id: audit.id,
        title: audit.title,
        description: audit.description,
      }));


    const result: AnalysisResult = {
      overallScore,
      categoryScores,
      recommendations: failedAudits,
    };

    return { result };
  } catch (error) {
    console.error('Error analyzing URL:', error);
    return { error: 'An unexpected error occurred during analysis.' };
  }
}
