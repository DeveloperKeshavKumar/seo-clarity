
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, ListChecks, Sparkles, Check, Building, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useUserUsage } from '@/hooks/use-user-usage';
import { useUser } from '@/firebase';

const features = [
  {
    icon: <BarChart3 className="h-10 w-10 text-primary" />,
    title: 'Comprehensive Analysis',
    description: 'Get a full audit of your website’s performance, accessibility, best practices, and SEO metrics, all powered by Google PageSpeed Insights.',
  },
  {
    icon: <Sparkles className="h-10 w-10 text-primary" />,
    title: 'AI-Powered Insights',
    description: 'No more confusing jargon. Our AI simplifies complex SEO recommendations into plain, easy-to-understand language so you know exactly what to do.',
  },
  {
    icon: <ListChecks className="h-10 w-10 text-primary" />,
    title: 'Actionable To-Do List',
    description: 'Receive a prioritized list of actionable steps. Addressing these issues will directly help improve your score, boost your visibility, and achieve higher rankings.',
  },
];

const pricingTiers = [
    {
        name: 'Free',
        id: 'free',
        price: '₹0',
        priceSuffix: '/mo',
        description: 'For individuals just getting started.',
        features: [
            '1 Analysis per day',
            '1 AI Explanation per day',
            'Basic SEO Metrics',
        ],
        cta: 'Get Started',
    },
    {
        name: 'Basic',
        id: 'basic',
        price: '₹499',
        priceSuffix: '/mo',
        description: 'For small businesses and freelancers.',
        features: [
            '25 Analyses per day',
            '25 AI Explanations per day',
            'Advanced SEO Metrics',
            'Email Support',
        ],
        cta: 'Upgrade to Basic',
    },
    {
        name: 'Pro',
        id: 'pro',
        price: '₹1499',
        priceSuffix: '/mo',
        description: 'For growing businesses that need more power.',
        features: [
            '100 Analyses per day',
            'Unlimited AI Explanations',
            'Historical Data & Trends',
            'Priority Email Support',
        ],
        cta: 'Go Pro',
        featured: true,
    },
];

const enterpriseTier = {
    name: 'Enterprise',
    description: 'Custom solutions for large organizations with high-volume analysis requirements and a need for dedicated support.',
    features: [
        'Unlimited Analyses & Explanations',
        'All Pro Features Included',
        'Dedicated Account Manager',
        'Custom Integrations & API Access',
        'Team Management & SSO',
    ],
    cta: 'Contact Sales',
    href: '#',
};


export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero');
  const { user } = useUser();
  const { tier } = useUserUsage();

  return (
    <div className="flex flex-col bg-background">
      {/* Hero Section */}
      <section className="w-full py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-6 grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col items-start text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-foreground font-headline">
              Demystify Your Website&apos;s SEO
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-lg">
              Get clear, actionable insights to improve your search ranking. SEO Clarity translates complex data into simple, step-by-step tasks.
            </p>
            <div className="mt-8">
              <Button asChild size="lg">
                <Link href={user ? "/analyze" : "/login"}>
                    Analyze Your Website <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative h-64 md:h-full w-full rounded-lg overflow-hidden shadow-xl">
             {heroImage && (
                <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    fill
                    data-ai-hint={heroImage.imageHint}
                    className="object-cover"
                />
             )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-16 md:py-24 bg-card border-y">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">A Simpler Path to Better SEO</h2>
            <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">Stop guessing and start improving. Our platform gives you the clarity you need to rank higher.</p>
          </div>
          <div className="grid gap-10 md:grid-cols-3">
            {features.map((feature, index) => (
              <div key={index} className="flex flex-col items-center md:items-start text-center md:text-left gap-4">
                {feature.icon}
                <div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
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
            <h2 className="text-3xl md:text-4xl font-bold font-headline">Pricing Plans</h2>
            <p className="mt-2 text-muted-foreground">Choose the plan that&apos;s right for you.</p>
          </div>
          <div className="grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto">
            {pricingTiers.map((tierOption) => {
                const isCurrentTier = user && tierOption.id === tier;
                const ctaText = isCurrentTier ? 'Your Current Plan' : (user ? 'Upgrade' : tierOption.cta);
                const href = user ? '/analyze' : '/login';

                return (
                    <Card key={tierOption.id} className={`flex flex-col ${tierOption.featured || isCurrentTier ? 'border-primary shadow-2xl' : 'shadow-lg'}`}>
                        <CardHeader className="p-6">
                            <h3 className="text-2xl font-bold">{tierOption.name}</h3>
                            <p className="text-muted-foreground">{tierOption.description}</p>
                            <div className="mt-4 flex items-baseline gap-2">
                                <span className="text-4xl font-bold">{tierOption.price}</span>
                                {tierOption.priceSuffix && <span className="text-muted-foreground">{tierOption.priceSuffix}</span>}
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col p-6 pt-0">
                            <ul className="space-y-4 mb-8 text-sm">
                                {tierOption.features.map((feature) => (
                                <li key={feature} className="flex items-start gap-3">
                                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-1" />
                                    <span>{feature}</span>
                                </li>
                                ))}
                            </ul>
                            <div className="mt-auto">
                                <Button asChild className="w-full" variant={tierOption.featured || isCurrentTier ? 'default' : 'outline'} disabled={isCurrentTier}>
                                    <Link href={href}>{ctaText}</Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
          </div>

          <Card className="max-w-5xl mx-auto mt-12 overflow-hidden shadow-lg border">
            <div className="grid md:grid-cols-2">
                <div className="p-8">
                    <div className="flex items-center gap-4 mb-4">
                        <Building className="w-10 h-10 text-primary" />
                        <h3 className="text-2xl font-bold">{enterpriseTier.name}</h3>
                    </div>
                    <p className="text-muted-foreground mb-6">{enterpriseTier.description}</p>
                    <ul className="space-y-4 text-sm grid sm:grid-cols-2 gap-x-8 gap-y-4 mb-8">
                        {enterpriseTier.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3">
                            <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-1" />
                            <span>{feature}</span>
                        </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-muted/30 p-8 flex flex-col justify-center items-center md:items-start">
                    <h4 className="text-xl font-semibold mb-4 text-center md:text-left">Have custom needs?</h4>
                     <Button asChild size="lg">
                        <Link href={enterpriseTier.href}>{enterpriseTier.cta}</Link>
                    </Button>
                </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full py-16 md:py-24 bg-card border-t">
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
}
