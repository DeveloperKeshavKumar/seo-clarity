import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, ListChecks, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';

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

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero');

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

      <section className="w-full py-16 md:py-24 lg:py-32">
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
    </div>
  );
}
