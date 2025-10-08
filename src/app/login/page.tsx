// src/app/login/page.tsx
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-muted-foreground">Signing in...</p>
      </div>
    </div>
  );
}
