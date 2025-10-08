'use server';

import { simplifySEOExplanations } from '@/ai/flows/simplify-seo-explanations';
import { AnalysisResult, AnalysisState, CategoryScore, Recommendation, Strategy } from '@/lib/types';
import { z } from 'zod';
import { getFirestore, doc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { getAuth } from 'firebase/auth';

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
    } catch (e: any) {
      console.error('Failed to simplify text:', e);
      // Return a structured error object.
      return { error: e.message || "Sorry, we couldn't simplify this explanation at the moment." };
    }
}

async function fetchPageSpeedData(url: string, strategy: Strategy, apiKey: string): Promise<AnalysisResult> {
  const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
    url
  )}&strategy=${strategy}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO&key=${apiKey}`;

  const response = await fetch(apiUrl);

  if (!response.ok) {
    const errorData = await response.json();
    console.error(`PageSpeed API Error (${strategy}):`, errorData);

    if (response.status === 429) {
      throw new Error("The daily limit for the PageSpeed API has been reached. This might be due to a shared project quota. Please try again later or use a different API key.");
    }

    const message = errorData?.error?.message || `An unknown error occurred with the PageSpeed API for ${strategy} analysis.`;
    throw new Error(`Failed to analyze URL. Status: ${response.status}. ${message}`);
  }

  const data = await response.json();
  const lighthouseResult = data.lighthouseResult;

  if (!lighthouseResult) {
      throw new Error(`Analysis failed: The API response for ${strategy} did not contain a valid Lighthouse result.`);
  }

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
    .filter((audit: any) => audit.score !== null && audit.score < 1 && audit.details && audit.details.type !== 'debugdata' && audit.id !== 'valid-source-maps' && audit.id !== 'uses-long-cache-ttl')
    .map((audit: any) => ({
      id: audit.id,
      title: audit.title,
      description: audit.description,
    }));

  return {
    url,
    strategy,
    overallScore,
    categoryScores,
    recommendations: failedAudits,
  };
}


export async function analyzeUrl(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  const apiKey = process.env.GOOGLE_PAGESPEED_API_KEY;
  const { firestore, auth } = initializeFirebase();
  const user = auth.currentUser;

  if (!user) {
    return { ...prevState, error: 'You must be logged in to analyze a URL.' };
  }

  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    const errorMessage = 'The Google PageSpeed API key is missing. Please add it to the .env file in your project to continue.';
    return { ...prevState, error: errorMessage };
  }

  const urlToAnalyze = formData.get('url') as string;
  const validation = UrlSchema.safeParse(urlToAnalyze);

  if (!validation.success) {
    return { ...prevState, error: validation.error.errors[0].message };
  }

  const validatedUrl = validation.data;
  
  try {
    const [mobileResult, desktopResult] = await Promise.all([
      fetchPageSpeedData(validatedUrl, 'mobile', apiKey),
      fetchPageSpeedData(validatedUrl, 'desktop', apiKey),
    ]);
    
    // Save to Firestore - don't block the UI response
    const analysisRef = collection(firestore, 'users', user.uid, 'analyses');
    addDoc(analysisRef, {
        userId: user.uid,
        url: validatedUrl,
        seoScore: mobileResult.overallScore, // Use mobile score as the primary score
        analysisDate: serverTimestamp(),
        recommendations: mobileResult.recommendations.map(r => ({ title: r.title, description: r.description.substring(0, 200) })), // Store title and a snippet
    }).catch(error => {
        console.error("Failed to save analysis to Firestore:", error);
        // Don't fail the whole request, just log the error
    });

    return { result: { mobile: mobileResult, desktop: desktopResult } };

  } catch (error) {
    console.error('Error analyzing URL:', error);
    if (error instanceof Error) {
        return { ...prevState, error: `An unexpected error occurred: ${error.message}` };
    }
    return { ...prevState, error: 'An unexpected error occurred during analysis.' };
  }
}
