import AnalysisHistory from './components/analysis-history';
import UsageSummary from './components/usage-summary';

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Your Dashboard</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Review your usage and past website analyses.
        </p>
      </div>
      <div className="max-w-3xl mx-auto mt-8 space-y-8">
        <UsageSummary />
        <AnalysisHistory />
      </div>
    </div>
  );
}
