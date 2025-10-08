
'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { useUserUsage } from '@/hooks/use-user-usage';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const features = [
  {
    icon: <CheckCircle2 className="w-5 h-5 text-primary" />,
    title: 'In-Depth SEO Analysis',
    description: 'Run comprehensive tests on performance, accessibility, best practices, and SEO for mobile and desktop.',
  },
  {
    icon: <CheckCircle2 className="w-5 h-5 text-primary" />,
    title: 'AI-Powered Recommendations',
    description: 'Turn complex SEO jargon into simple, actionable steps with our AI explanation feature.',
  },
  {
    icon: <CheckCircle2 className="w-5 h-5 text-primary" />,
    title: 'Track Your Progress',
    description: 'A dedicated dashboard to view your latest report, track daily usage, and browse your analysis history.',
  },
];

const pricingTiers = [
    {
        name: 'Free',
        price: { usd: 0, inr: 0 },
        description: 'For individuals and hobbyists getting started with SEO.',
        features: ['1 Analysis per day', '1 AI Explanation per day'],
        tierId: 'free',
        highlight: false,
    },
    {
        name: 'Basic',
        price: { usd: 10, inr: 830 },
        description: 'For individuals who need a bit more power.',
        features: ['25 Analyses per day', '25 AI Explanations per day'],
        tierId: 'basic',
        highlight: false,
    },
    {
        name: 'Pro',
        price: { usd: 25, inr: 2075 },
        description: 'For professionals and small businesses who need more.',
        features: ['100 Analyses per day', 'Unlimited AI Explanations'],
        tierId: 'pro',
        highlight: true,
    },
];

export default function Home() {
  const { user } = useUser();
  const { tier: currentTier } = useUserUsage();
  const [currency, setCurrency] = useState<'usd' | 'inr'>('usd');

  const getCtaText = (tierId: string) => {
    if (!user) return 'Get Started';
    if (currentTier === tierId) return 'Your Current Plan';
    if (tierId === 'enterprise') return 'Contact Sales';
    return 'Upgrade';
  };

  const getHref = (tierId: string) => {
    if (tierId === 'enterprise') return 'mailto:sales@example.com';
    return user ? '/analyze' : '/login';
  }

  const currencySymbols = {
    usd: '$',
    inr: '₹',
  };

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
                <Link href={user ? '/analyze' : '/login'}>
                    Get Started <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-16 md:py-24 bg-muted/50">
        <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold font-headline">Everything You Need to Succeed</h2>
                <p className="text-lg text-muted-foreground mt-2">Powerful features to put you in control of your SEO.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-4">
                        <div className="flex-shrink-0 mt-1">{feature.icon}</div>
                        <div>
                            <h3 className="text-lg font-semibold">{feature.title}</h3>
                            <p className="text-muted-foreground mt-1">{feature.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="w-full py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">Choose Your Plan</h2>
            <p className="text-lg text-muted-foreground mt-2">Simple pricing for businesses of all sizes.</p>
          </div>
            <div className="flex justify-center items-center gap-4 mb-8">
                <RadioGroup defaultValue="usd" onValueChange={(value) => setCurrency(value as 'usd' | 'inr')} className="flex items-center space-x-4 border p-1 rounded-full">
                    <Label htmlFor="usd" className={cn("px-4 py-1.5 rounded-full cursor-pointer transition-colors", currency === 'usd' && "bg-primary text-primary-foreground")}>
                        <RadioGroupItem value="usd" id="usd" className="sr-only" />
                        USD
                    </Label>
                     <Label htmlFor="inr" className={cn("px-4 py-1.5 rounded-full cursor-pointer transition-colors", currency === 'inr' && "bg-primary text-primary-foreground")}>
                        <RadioGroupItem value="inr" id="inr" className="sr-only" />
                        INR
                    </Label>
                </RadioGroup>
            </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingTiers.map((tier) => (
              <Card key={tier.name} className={cn('flex flex-col rounded-lg shadow-lg', { 'border-2 border-primary': tier.highlight })}>
                <CardHeader className={cn({'bg-primary text-primary-foreground rounded-t-lg': tier.highlight})}>
                  <CardTitle className="text-2xl font-bold">{tier.name}</CardTitle>
                  <CardDescription className={cn({'text-primary-foreground/90': tier.highlight})}>{tier.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow space-y-6 pt-6">
                  <div className="text-4xl font-bold">
                    {currencySymbols[currency]}{tier.price[currency]}
                    {tier.price.usd > 0 && <span className="text-sm font-normal text-muted-foreground">/month</span>}
                  </div>
                  <ul className="space-y-3">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <div className="p-6 pt-0 mt-auto">
                  <Button asChild className="w-full" variant={tier.highlight ? 'default' : 'outline'} disabled={user ? currentTier === tier.tierId : false}>
                    <Link href={getHref(tier.tierId)}>
                      {getCtaText(tier.tierId)}
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="mt-12 max-w-5xl mx-auto overflow-hidden shadow-lg">
            <div className="md:flex">
                <div className="md:w-1/2 p-8">
                    <h3 className="text-2xl font-bold">Enterprise Plan</h3>
                    <p className="text-muted-foreground mt-2">For large teams with custom needs and integrations.</p>
                    <ul className="space-y-3 mt-6">
                        <li className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                            <span>Unlimited Analyses</span>
                        </li>
                        <li className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                            <span>Unlimited AI Explanations</span>
                        </li>
                        <li className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                            <span>Dedicated Support & SLA</span>
                        </li>
                    </ul>
                </div>
                <div className="md:w-1/2 bg-muted/50 p-8 flex items-center justify-center">
                     <Button asChild size="lg" variant="default">
                        <Link href={getHref('enterprise')}>
                          {getCtaText('enterprise')}
                        </Link>
                    </Button>
                </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full py-16 md:py-24 bg-card border-y">
         <div className="container mx-auto px-4 md:px-6 text-center">
            <h2 className="text-3xl font-bold font-headline mb-4">Ready to Improve Your SEO?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Enter your URL and get a free, detailed analysis in seconds. No credit card required.</p>
            <Button asChild size="lg">
                <Link href={user ? "/analyze" : "/login"}>
                    Start Your Free Analysis
                </Link>
            </Button>
         </div>
      </section>

    </div>
  );

    