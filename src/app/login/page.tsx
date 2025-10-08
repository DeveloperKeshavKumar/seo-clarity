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
  signInWithPopup,
} from 'firebase/auth';
import { Loader2, LogIn } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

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
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<AuthError | null>(null);

  useEffect(() => {
    // When the user is loaded, stop showing the loader.
    // If a user is logged in, they will be redirected.
    if (!isUserLoading) {
      setIsLoading(false);
    }
  }, [isUserLoading]);

  // If user is already logged in, redirect them.
  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace('/analyze');
    }
  }, [user, isUserLoading, router]);

  // Handle the redirect result from Google.
  useEffect(() => {
    if (!auth) return;

    // This checks for a redirect result.
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          // A user was signed in. The useEffect above will handle the redirect.
          setIsLoading(false);
        } else {
          // No user signed in via redirect, no problem.
          setIsLoading(false);
        }
      })
      .catch((error) => {
        console.error('Login page redirect error:', error);
        setAuthError(error);
        setIsLoading(false);
      });
  }, [auth]);

  const handleGoogleSignIn = () => {
    if (!auth) return;
    setAuthError(null);
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    signInWithRedirect(auth, provider);
  };
  
  const handleEmailAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth) return;

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    setAuthError(null);
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // The useEffect for user state will handle the redirect to /analyze
    } catch (error) {
        const authError = error as AuthError;
        if (authError.code === 'auth/user-not-found') {
            // If user does not exist, create a new account
            try {
                await createUserWithEmailAndPassword(auth, email, password);
                 // The useEffect for user state will handle the redirect to /analyze
            } catch (createError) {
                setAuthError(createError as AuthError);
                toast({
                    variant: 'destructive',
                    title: 'Account Creation Failed',
                    description: (createError as AuthError).message,
                });
            }
        } else {
            // Handle other sign-in errors (e.g., wrong password)
            setAuthError(authError);
            toast({
                variant: 'destructive',
                title: 'Authentication Failed',
                description: authError.message,
            });
        }
    } finally {
        setIsLoading(false);
    }
};

  // While loading user state or handling redirect, show a loader.
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Signing in...</p>
        </div>
      </div>
    );
  }

  // If user object is loaded and there is no user, show login UI.
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted/40 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome</CardTitle>
          <CardDescription>Sign in or create an account to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="email">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="google">Google</TabsTrigger>
            </TabsList>
            <TabsContent value="email" className="py-4">
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" placeholder="m@example.com" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" name="password" type="password" required />
                </div>
                {authError && (
                    <Alert variant="destructive" className="mt-4">
                        <AlertTitle>Login Failed</AlertTitle>
                        <AlertDescription>{authError.message}</AlertDescription>
                    </Alert>
                )}
                <Button type="submit" name="submit" className="w-full">
                  <LogIn className="mr-2 h-4 w-4" />
                  Continue with Email
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="google" className="py-4">
              <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
                <GoogleIcon className="mr-2 h-5 w-5" />
                Sign in with Google
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
