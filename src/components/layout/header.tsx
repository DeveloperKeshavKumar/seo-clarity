'use client';

import { Layers3 } from 'lucide-react';
import Link from 'next/link';
import { AuthButton } from '../auth-button';
import { useUser } from '@/firebase';

export function Header() {
  const { user } = useUser();

  return (
    <header className="py-4 px-4 md:px-6 bg-background/80 backdrop-blur-sm sticky top-0 z-40 border-b">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Layers3 className="w-6 h-6 text-primary" />
          <span className="text-xl font-bold text-foreground">SEO Clarity</span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/analyze" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">Analyze</Link>
          {user && (
            <Link href="/dashboard" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">Dashboard</Link>
          )}
          <Link href="/#pricing" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">Pricing</Link>
          <AuthButton />
        </nav>
      </div>
    </header>
  );
}
