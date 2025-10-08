'use client';

import { useEffect } from 'react';
import { useAuth, useUser } from '@/firebase';
import { GoogleAuthProvider, signInWithRedirect } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // If the user is loaded and exists, they are logged in. Redirect them away from login.
    if (!isUserLoading && user) {
      router.replace('/analyze');
      return;
    }

    // If the auth service and user loading is finished, and there's no user,
    // then it's safe to initiate the sign-in process.
    if (auth && !isUserLoading && !user) {
      const provider = new GoogleAuthProvider();
      // This function will redirect the user to Google's sign-in page.
      // After signing in, Google will redirect them back to this same page.
      // At that point, the `useUser` hook will detect the new auth state,
      // the `user` object will be populated, and the first `if` block in this
      // `useEffect` will execute, redirecting them to the analyze page.
      signInWithRedirect(auth, provider);
    }
  }, [auth, user, isUserLoading, router]);

  // While the user state is loading or we are redirecting, show a loading indicator.
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-muted-foreground">Redirecting to sign-in...</p>
      </div>
    </div>
  );
}
