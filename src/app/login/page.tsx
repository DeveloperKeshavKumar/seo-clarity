'use client';

import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@/firebase';
import {
  GoogleAuthProvider,
  signInWithRedirect,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  getRedirectResult,
  AuthError,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Loader2, LogIn } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" {...props}>
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    />
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
    />
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.012,35.846,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    />
  </svg>
);

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<AuthError | null>(null);
  const [isNewUser, setIsNewUser] = useState(false);

  // This effect handles the redirect from Google Sign-In
  useEffect(() => {
    if (!auth || isUserLoading) return;

    // Show loading state while we check for redirect result
    const wasRedirected = sessionStorage.getItem('firebase-google-redirect') === 'true';
    if (wasRedirected) {
        setIsLoading(true);
        sessionStorage.removeItem('firebase-google-redirect');
    }
    
    getRedirectResult(auth)
      .then((result) => {
        if (result && result.user && firestore) {
          // User has just signed in via redirect.
          const userRef = doc(firestore, "users", result.user.uid);
          // Use setDoc with merge:true to create or update the user document.
          return setDoc(userRef, { 
              name: result.user.displayName,
              email: result.user.email,
              tier: 'free',
              analysesToday: 0,
              simplificationsToday: 0,
              lastUsageDate: ''
          }, { merge: true });
        }
      })
      .then(() => {
        // Redirect will be handled by the user state effect below.
      })
      .catch((error) => {
        console.error('Login page redirect error:', error);
        setAuthError(error);
        toast({
          variant: 'destructive',
          title: 'Authentication Failed',
          description: error.message,
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [auth, isUserLoading, firestore, toast]);

  // This effect handles redirecting the user once they are logged in.
  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace('/analyze');
    }
  }, [user, isUserLoading, router]);
  
  const handleGoogleSignIn = () => {
    if (!auth) return;
    setAuthError(null);
    setIsLoading(true);
    // Set a flag to indicate that a redirect is in progress.
    sessionStorage.setItem('firebase-google-redirect', 'true');
    const provider = new GoogleAuthProvider();
    signInWithRedirect(auth, provider);
  };
  
  const handleEmailAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth || !firestore) return;

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    setAuthError(null);
    setIsLoading(true);

    try {
      if (isNewUser) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userRef = doc(firestore, "users", userCredential.user.uid);
        await setDoc(userRef, { 
            name: email.split('@')[0], // Default name
            email: email,
            tier: 'free',
            analysesToday: 0,
            simplificationsToday: 0,
            lastUsageDate: ''
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      // The useEffect for user state will handle the redirect to /analyze
    } catch (error) {
        const authError = error as AuthError;
        setAuthError(authError);
        toast({
            variant: 'destructive',
            title: isNewUser ? 'Account Creation Failed' : 'Authentication Failed',
            description: authError.message,
        });
    } finally {
        setIsLoading(false);
    }
  };

  if (isUserLoading || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Signing in...</p>
        </div>
      </div>
    );
  }
  
  // If user is loaded and not null, they are already logged in but haven't been redirected yet.
  // Show loading until the redirect happens.
  if (user) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Redirecting...</p>
            </div>
        </div>
    );
  }


  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted/40 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome User</CardTitle>
          <CardDescription>Sign in to access your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
                <GoogleIcon className="mr-2 h-5 w-5" />
                Sign in with Google
            </Button>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                        OR
                    </span>
                </div>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" placeholder="m@example.com" required disabled={isLoading} />
              </div>
              <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" name="password" type="password" required disabled={isLoading} />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="isNewUser" checked={isNewUser} onCheckedChange={(checked) => setIsNewUser(checked as boolean)} disabled={isLoading}/>
                <Label htmlFor="isNewUser" className="text-sm font-normal text-muted-foreground">I am a new user</Label>
              </div>
              {authError && (
                  <Alert variant="destructive" className="mt-4">
                      <AlertTitle>Authentication Failed</AlertTitle>
                      <AlertDescription>{authError.message}</AlertDescription>
                  </Alert>
              )}
              <Button type="submit" name="submit" className="w-full" disabled={isLoading}>
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
              </Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
