'use server';

import { simplifySEOExplanations } from '@/ai/flows/simplify-seo-explanations';
import { AnalysisResult, AnalysisState, CategoryScore, Recommendation, Strategy } from '@/lib/types';
import { z } from 'zod';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

// Initialize Firebase Admin SDK if not already initialized
if (!getApps().length) {
  initializeApp({ projectId: firebaseConfig.projectId });
}

const db = getFirestore();

// Define usage limits for different tiers
const TIER_LIMITS = {
    free: { analyses: 1, simplifications: 1 },
    basic: { analyses: 25, simplifications: 25 },
    pro: { analyses: 100, simplifications: Infinity },
    enterprise: { analyses: Infinity, simplifications: Infinity },
};

const UrlSchema = z.string().url({ message: 'Please enter a valid URL.' });
const TextSchema = z.string();

async function checkUsage(userId: string, type: 'analyses' | 'simplifications'): Promise<{ allowed: boolean; message?: string }> {
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    const userData = userDoc.data();

    if (!userData) {
        return { allowed: false, message: "User data not found." };
    }

    const tier = userData.tier || 'free';
    const limit = TIER_LIMITS[tier as keyof typeof TIER_LIMITS]?.[type] || 0;
    
    if (limit === Infinity) {
        return { allowed: true };
    }

    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const lastUsageDate = userData.lastUsageDate;
    
    let currentCount = 0;
    if (lastUsageDate === today) {
        currentCount = userData[type === 'analyses' ? 'analysesToday' : 'simplificationsToday'] || 0;
    }

    if (currentCount >= limit) {
        return { allowed: false, message: `You have reached your daily limit for ${type}. Please upgrade your plan for more.` };
    }

    return { allowed: true };
}


async function updateUserUsage(userId: string, type: 'analyses' | 'simplifications') {
    const userRef = db.collection('users').doc(userId);
    const today = new Date().toISOString().split('T')[0];
    const userDoc = await userRef.get();
    const userData = userDoc.data();
    
    const usageField = type === 'analyses' ? 'analysesToday' : 'simplificationsToday';

    if (userData?.lastUsageDate === today) {
        await userRef.update({
            [usageField]: FieldValue.increment(1)
        });
    } else {
        // Reset counts for the new day
        await userRef.update({
            analysesToday: type === 'analyses' ? 1 : 0,
            simplificationsToday: type === 'simplifications' ? 1 : 0,
            lastUsageDate: today
        });
    }
}


export async function simplifyAction(text: string, userId: string): Promise<{ simplifiedText: string } | { error: string }> {
    const validation = TextSchema.safeParse(text);
    if (!validation.success) {
      return { error: 'Invalid text provided for simplification.' };
    }

    const usageCheck = await checkUsage(userId, 'simplifications');
    if (!usageCheck.allowed) {
        return { error: usageCheck.message };
    }
    
    try {
      const result = await simplifySEOExplanations({ text: validation.data });
      await updateUserUsage(userId, 'simplifications');
      return { simplifiedText: result.simplifiedText };
    } catch (e: any) {
      console.error('Failed to simplify text:', e);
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

  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    const errorMessage = 'The Google PageSpeed API key is missing. Please add it to the .env file in your project to continue.';
    return { ...prevState, error: errorMessage };
  }

  const urlToAnalyze = formData.get('url') as string;
  const userId = formData.get('userId') as string;
  const validation = UrlSchema.safeParse(urlToAnalyze);

  if (!validation.success) {
    return { ...prevState, error: validation.error.errors[0].message };
  }

  if (!userId) {
    return { ...prevState, error: "You must be logged in to perform an analysis." };
  }
  
  const usageCheck = await checkUsage(userId, 'analyses');
  if (!usageCheck.allowed) {
      return { ...prevState, error: usageCheck.message };
  }

  const validatedUrl = validation.data;
  
  try {
    const [mobileResult, desktopResult] = await Promise.all([
      fetchPageSpeedData(validatedUrl, 'mobile', apiKey),
      fetchPageSpeedData(validatedUrl, 'desktop', apiKey),
    ]);
    
    await updateUserUsage(userId, 'analyses');
    
    return { result: { mobile: mobileResult, desktop: desktopResult } };

  } catch (error) {
    console.error('Error analyzing URL:', error);
    if (error instanceof Error) {
        return { ...prevState, error: `An unexpected error occurred: ${error.message}` };
    }
    return { ...prevState, error: 'An unexpected error occurred during analysis.' };
  }
}
