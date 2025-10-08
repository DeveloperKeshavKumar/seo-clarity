export type Strategy = 'mobile' | 'desktop';

export interface CategoryScore {
  id: string;
  title: string;
  score: number;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
}

export interface AnalysisResult {
  url: string;
  strategy: Strategy;
  overallScore: number;
  categoryScores: CategoryScore[];
  recommendations: Recommendation[];
}

export type AnalysisState = {
  result?: {
    mobile: AnalysisResult;
    desktop: AnalysisResult;
  };
  error?: string;
};

// Represents the structure of a single analysis document in Firestore
export interface Analysis {
  id: string;
  userId: string;
  url: string;
  analysisDate: string;
  mobile: {
    overallScore: number;
    categoryScores: CategoryScore[];
  };
  desktop: {
    overallScore: number;
    categoryScores: CategoryScore[];
  };
}
