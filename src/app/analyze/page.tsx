import UrlFormWrapper from './components/url-form-wrapper';

export default function AnalyzePage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Analyze Your Website</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Enter your website URL to get a comprehensive SEO analysis and AI-powered recommendations.
        </p>
      </div>
      <div className="max-w-3xl mx-auto mt-8">
        <UrlFormWrapper />
      </div>
    </div>
  );
}
