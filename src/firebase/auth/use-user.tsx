'use client';
import { useEffect, useState } from 'react';
import { Auth, User, onAuthStateChanged, getRedirectResult } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';

export interface UserHookResult {
    user: User | null;
    isUserLoading: boolean;
    userError: Error | null;
}

export const useUser = (): UserHookResult => {
    const auth = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<User | null>(null);
    const [isUserLoading, setIsUserLoading] = useState(true);
    const [userError, setUserError] = useState<Error | null>(null);

    useEffect(() => {
        if (!auth) {
            setIsUserLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(
            auth,
            (firebaseUser) => {
                setUser(firebaseUser);
                setIsUserLoading(false);
                if (firebaseUser && pathname === '/login') {
                    router.replace('/analyze');
                }
            },
            (error) => {
                console.error("useUser: onAuthStateChanged error:", error);
                setUserError(error);
                setIsUserLoading(false);
            }
        );

        getRedirectResult(auth).catch((error) => {
            console.error("useUser: getRedirectResult error:", error);
            setUserError(error);
            setIsUserLoading(false);
        });

        return () => unsubscribe();
    }, [auth, router, pathname]);

    return { user, isUserLoading, userError };
};
