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
  simplifiedDescription?: string; // Add optional field to store simplification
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

// Represents the structure of a lightweight analysis summary in Firestore history
export interface AnalysisSummary {
  id: string;
  userId: string;
  url: string;
  analysisDate: string;
  mobile: {
    overallScore: number;
    categoryScores: Pick<CategoryScore, 'id' | 'title' | 'score'>[];
  };
  desktop: {
    overallScore: number;
    categoryScores: Pick<CategoryScore, 'id' | 'title' | 'score'>[];
  };
}


// Represents the structure of a full analysis report document in Firestore
export interface FullAnalysisReport {
  id: string;
  userId: string;
  url: string;
  analysisDate: string;
  mobile: AnalysisResult;
  desktop: AnalysisResult;
}
