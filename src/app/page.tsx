
'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useUser } from '@/firebase';

export default function Home() {
  const { user } = useUser();
  const href = user ? "/analyze" : "/login";

  return (
    <div className="flex flex-col bg-background">
      {/* Hero Section */}
      <section className="w-full py-20 md:py-32 lg:py-40">
        <div className="container mx-auto px-4 md:px-6 text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-foreground font-headline">
              Demystify Your Website&apos;s SEO
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Get clear, actionable insights to improve your search ranking. SEO Clarity translates complex data into simple, step-by-step tasks.
            </p>
            <div className="mt-8">
              <Button asChild size="lg">
                <Link href={href}>
                    Get Started <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full py-16 md:py-24 bg-card border-y">
         <div className="container mx-auto px-4 md:px-6 text-center">
            <h2 className="text-3xl font-bold font-headline mb-4">Ready to Improve Your SEO?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Enter your URL and get a free, detailed analysis in seconds. No credit card required.</p>
            <Button asChild size="lg">
                <Link href={href}>
                    Start Your Free Analysis
                </Link>
            </Button>
         </div>
      </section>

    </div>
  );
}
