
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, ListChecks, Sparkles, Check, Building } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useUserUsage } from '@/hooks/use-user-usage';
import { useUser } from '@/firebase';

const features = [
  {
    icon: <BarChart3 className="h-8 w-8 text-primary" />,
    title: 'Comprehensive Analysis',
    description: 'We check performance, accessibility, best practices, and SEO metrics from Google PageSpeed Insights.',
  },
  {
    icon: <Sparkles className="h-8 w-8 text-primary" />,
    title: 'Simplified Insights',
    description: 'No more jargon. We use AI to explain complex topics in simple, easy-to-understand terms.',
  },
  {
    icon: <ListChecks className="h-8 w-8 text-primary" />,
    title: 'Actionable Steps',
    description: 'Get a clear to-do list to improve your score, boost your visibility, and rank higher.',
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
        href: '/analyze',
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
        href: '/analyze',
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
        href: '/analyze',
        featured: true,
    },
];

const enterpriseTier = {
    name: 'Enterprise',
    description: 'For large organizations with custom needs and high-volume analysis requirements.',
    features: [
        'Unlimited Analyses',
        'All Pro Features',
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
  const { tier, isUsageLoading } = useUserUsage();

  return (
    <div className="flex flex-col">
      <section className="relative w-full py-20 md:py-32 lg:py-40 bg-card overflow-hidden">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-foreground font-headline">
              Demystify Your Website&apos;s SEO
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground">
              Get clear, actionable insights to improve your search ranking. SEO Clarity translates complex data into simple steps.
            </p>
            <div className="mt-8">
              <Button asChild size="lg">
                <Link href="/analyze">Analyze Your Website</Link>
              </Button>
            </div>
          </div>
        </div>
        {heroImage && (
          <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-10 dark:opacity-5">
             <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                data-ai-hint={heroImage.imageHint}
                className="object-cover"
              />
          </div>
        )}
      </section>

      <section id="features" className="w-full py-16 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">How It Works</h2>
            <p className="mt-2 text-muted-foreground">A simple process to unlock powerful results.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature, index) => (
              <Card key={index} className="flex flex-col items-center text-center p-6">
                <CardHeader className="p-0 mb-4">
                  {feature.icon}
                </CardHeader>
                <CardContent className="p-0">
                  <CardTitle className="text-xl font-semibold mb-2">{feature.title}</CardTitle>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="w-full py-16 md:py-24 lg:py-32 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">Pricing Plans</h2>
            <p className="mt-2 text-muted-foreground">Choose the plan that's right for you.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {pricingTiers.map((tierOption) => {
                const isCurrentTier = user && tierOption.id === tier;
                const ctaText = isCurrentTier ? 'Your Current Plan' : (user && tierOption.id !== tier ? 'Upgrade' : tierOption.cta);
                const href = user ? tierOption.href : '/login';

                return (
                    <Card key={tierOption.name} className={`flex flex-col ${tierOption.featured || isCurrentTier ? 'border-primary shadow-lg' : ''}`}>
                        <CardHeader className="p-6">
                        <h3 className="text-2xl font-bold">{tierOption.name}</h3>
                        <p className="text-muted-foreground">{tierOption.description}</p>
                        <div className="mt-4">
                            <span className="text-4xl font-bold">{tierOption.price}</span>
                            {tierOption.priceSuffix && <span className="text-muted-foreground">{tierOption.priceSuffix}</span>}
                        </div>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col p-6 pt-0">
                        <ul className="space-y-4 mb-8">
                            {tierOption.features.map((feature) => (
                            <li key={feature} className="flex items-start gap-3">
                                <Check className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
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

          <Card className="max-w-5xl mx-auto mt-12 overflow-hidden">
            <div className="md:flex">
                <div className="md:w-1/3 bg-muted/50 p-8 flex flex-col items-center justify-center text-center">
                    <Building className="w-12 h-12 text-primary mb-4" />
                    <h3 className="text-2xl font-bold">{enterpriseTier.name}</h3>
                    <p className="text-muted-foreground mt-2">{enterpriseTier.description}</p>
                </div>
                <div className="md:w-2/3 p-8">
                    <h4 className="font-semibold text-lg mb-4">Includes everything in Pro, plus:</h4>
                    <ul className="space-y-4 mb-8 grid sm:grid-cols-2 gap-x-8">
                        {enterpriseTier.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3">
                            <Check className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                            <span>{feature}</span>
                        </li>
                        ))}
                    </ul>
                    <div className="mt-auto">
                        <Button asChild size="lg">
                            <Link href={enterpriseTier.href}>{enterpriseTier.cta}</Link>
                        </Button>
                    </div>
                </div>
            </div>
          </Card>

        </div>
      </section>

    </div>
  );
}
