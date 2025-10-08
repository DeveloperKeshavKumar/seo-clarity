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
  overallScore: number;
  categoryScores: CategoryScore[];
  recommendations: Recommendation[];
}

export type AnalysisState = {
  result?: AnalysisResult;
  error?: string;
};
