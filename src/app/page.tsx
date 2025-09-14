
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { UserPlus, LogIn, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { KathaLogo } from '@/components/KathaLogo';

export default function Home() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace('/home');
    }
  }, [user, router]);

  if (loading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-gradient-to-br from-amber-50 via-amber-100 to-green-50 dark:from-stone-800 dark:via-stone-900 dark:to-green-950">
      <div className="absolute inset-0 z-0 opacity-20 bg-[url('/scroll.svg')] bg-repeat"></div>
      
      <main className="container z-10 mx-auto flex h-full flex-1 flex-col items-center justify-center px-4 py-16 text-center text-foreground animate-fade-in-up">
        <header className="mb-8 md:mb-12">
          <div className="flex flex-col items-center justify-center gap-4 mb-4">
            <KathaLogo className="h-24 w-24 text-primary" />
            <h1 className="font-sans text-5xl font-bold tracking-tight sm:text-7xl md:text-8xl">
              Katha
            </h1>
          </div>
          <p className="mt-4 max-w-2xl text-base text-stone-600 dark:text-stone-300">
            Every place has a story. Begin your adventure and uncover the forgotten tales of history, folklore, and legend — right where you stand.
          </p>
        </header>

        <div className="flex w-full max-w-xs flex-col gap-4 sm:max-w-md sm:flex-row">
          <Link href="/signup" className="w-full">
            <Button size="lg" className="w-full rounded-full px-10 py-6 text-lg shadow-lg animate-glow-primary">
              <UserPlus className="mr-3 h-6 w-6" />
              Sign Up
            </Button>
          </Link>
          <Link href="/login" className="w-full">
            <Button size="lg" variant="secondary" className="w-full rounded-full bg-amber-100/80 px-10 py-6 text-lg text-stone-800 shadow-lg hover:bg-amber-200/90 dark:bg-stone-700 dark:text-stone-100 dark:hover:bg-stone-600">
              <LogIn className="mr-3 h-6 w-6" />
              Log In
            </Button>
          </Link>
        </div>
      </main>

       <div className="absolute bottom-0 left-0 w-full h-48 bg-gradient-to-t from-green-100/50 to-transparent dark:from-green-950/40 z-0"></div>
       <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-amber-100/50 to-transparent dark:from-amber-950/40 z-0"></div>


      <footer className="absolute bottom-0 z-10 w-full p-4 text-center">
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Katha. All rights reserved.</p>
      </footer>
    </div>
  );
}
