
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, ListChecks, Sparkles, Check, Building, ArrowRight, Search, Bot, LineChart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useUserUsage } from '@/hooks/use-user-usage';
import { useUser } from '@/firebase';

const howItWorks = [
    {
        icon: <Search className="h-10 w-10 text-primary" />,
        title: '1. Analyze Your URL',
        description: 'Enter the full URL of any website you want to analyze. Our tool gets to work instantly, powered by Google PageSpeed Insights.',
    },
    {
        icon: <Bot className="h-10 w-10 text-primary" />,
        title: '2. Get AI-Powered Insights',
        description: 'Receive a detailed report on performance, SEO, and accessibility. Use our AI to simplify complex jargon into actionable advice.',
    },
    {
        icon: <LineChart className="h-10 w-10 text-primary" />,
        title: '3. Improve and Rank Higher',
        description: 'Follow the prioritized, step-by-step recommendations to fix issues, improve your score, and boost your search engine ranking.',
    }
];

const features = [
  {
    icon: <BarChart3 className="h-8 w-8 text-primary" />,
    title: 'Comprehensive Analysis',
    description: 'Audit your site’s performance, accessibility, best practices, and SEO metrics.',
  },
  {
    icon: <Sparkles className="h-8 w-8 text-primary" />,
    title: 'AI-Powered Insights',
    description: 'Our AI simplifies complex SEO recommendations into plain, easy-to-understand language.',
  },
  {
    icon: <ListChecks className="h-8 w-8 text-primary" />,
    title: 'Actionable To-Do List',
    description: 'Get a prioritized list of steps to improve your score and boost your visibility.',
  },
   {
    icon: <Check className="h-8 w-8 text-primary" />,
    title: 'Mobile & Desktop Scores',
    description: 'See how your site performs on different devices to ensure a great user experience for everyone.',
  },
   {
    icon: <Building className="h-8 w-8 text-primary" />,
    title: 'User-Based Tiers',
    description: 'From free to enterprise, choose a plan that fits your needs for daily analyses and AI explanations.',
  },
   {
    icon: <ArrowRight className="h-8 w-8 text-primary" />,
    title: 'Persistent Reports',
    description: 'Your latest full analysis is saved to your dashboard, so you can always revisit your recommendations.',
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
  const { user } = useUser();
  const { tier } = useUserUsage();

  return (
    <div className="flex flex-col bg-background">
      {/* Hero Section */}
      <section className="w-full py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-6 text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-foreground font-headline">
              Demystify Your Website&apos;s SEO
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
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
      </section>

      {/* How It Works Section */}
       <section id="how-it-works" className="w-full py-16 md:py-24 bg-card border-y">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">How It Works</h2>
            <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">A simple path to better SEO in just three steps.</p>
          </div>
          <div className="grid gap-10 md:grid-cols-3 max-w-5xl mx-auto">
            {howItWorks.map((step, index) => (
              <div key={index} className="flex flex-col items-center text-center gap-4">
                {step.icon}
                <div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">Everything You Need to Succeed</h2>
            <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">Stop guessing and start improving. Our platform gives you the clarity you need to rank higher.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {features.map((feature, index) => (
                <Card key={index} className="bg-transparent shadow-none border-none">
                    <CardHeader className="flex flex-row items-center gap-4 p-0">
                        {feature.icon}
                        <CardTitle className="text-lg font-semibold">{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 mt-2">
                        <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="w-full py-16 md:py-24 bg-card border-y">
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
      <section className="w-full py-16 md:py-24">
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

    