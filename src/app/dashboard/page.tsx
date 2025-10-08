import AnalysisHistory from './components/analysis-history';
import RecentAnalysis from './components/recent-analysis';
import UsageSummary from './components/usage-summary';

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Your Dashboard</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Review your usage, see your latest report, and view past analyses.
        </p>
      </div>
      <div className="max-w-3xl mx-auto mt-8 space-y-8">
        <UsageSummary />
        <RecentAnalysis />
        <AnalysisHistory />
      </div>
    </div>
  );
}
