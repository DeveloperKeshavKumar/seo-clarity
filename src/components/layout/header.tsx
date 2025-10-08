import { Layers3 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';

export function Header() {
  return (
    <header className="py-4 px-4 md:px-6 bg-background/80 backdrop-blur-sm sticky top-0 z-40 border-b">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Layers3 className="w-6 h-6 text-primary" />
          <span className="text-xl font-bold text-foreground">SEO Clarity</span>
        </Link>
        <nav>
          <Button asChild variant="ghost">
            <Link href="/analyze">Analyze</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
