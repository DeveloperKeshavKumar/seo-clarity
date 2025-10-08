'use client';
import { useEffect, useState } from 'react';
import { Auth, User, onAuthStateChanged, getRedirectResult } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';

export interface UserHookResult {
    user: User | null;
    isUserLoading: boolean;
    userError: Error | null;
}

export const useUser = (): UserHookResult => {
    const auth = useAuth();
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [isUserLoading, setIsUserLoading] = useState(true);
    const [userError, setUserError] = useState<Error | null>(null);

    useEffect(() => {
        if (!auth) {
            setIsUserLoading(false);
            // We don't set an error here because auth might not be available on first render
            return;
        }

        const unsubscribe = onAuthStateChanged(
            auth,
            (firebaseUser) => {
                setUser(firebaseUser);
                setIsUserLoading(false);
                // If user logs in, and they are on the login page, redirect them.
                if (firebaseUser && window.location.pathname === '/login') {
                    router.replace('/analyze');
                }
            },
            (error) => {
                console.error("useUser: onAuthStateChanged error:", error);
                setUserError(error);
                setIsUserLoading(false);
            }
        );

        // Also check for redirect result, which is necessary after a redirect sign-in.
        getRedirectResult(auth).catch((error) => {
            console.error("useUser: getRedirectResult error:", error);
            setUserError(error);
            setIsUserLoading(false);
        });


        return () => unsubscribe();
    }, [auth, router]);

    return { user, isUserLoading, userError };
};
