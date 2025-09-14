
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { KathaLogo } from '@/components/KathaLogo';


export default function SignupPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSignUp = async () => {
        setIsLoading(true);
        if (!name) {
             toast({
                title: "Sign Up Failed",
                description: "Please enter your name.",
                variant: "destructive",
            });
            setIsLoading(false);
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            if(userCredential.user) {
                // Use the user's unique ID as a permanent seed for their avatar.
                const photoURL = `https://picsum.photos/seed/${userCredential.user.uid}/200`;

                await updateProfile(userCredential.user, {
                    displayName: name,
                    photoURL: photoURL
                });
            }

            toast({
                title: "Account Created",
                description: "You have been successfully signed up.",
            });
            router.push('/home');
        } catch (error: any) {
            console.error("Error signing up:", error);
            toast({
                title: "Sign Up Failed",
                description: error.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-amber-100 to-green-50 dark:from-stone-800 dark:via-stone-900 dark:to-green-950">
       <div className="absolute inset-0 z-0 opacity-20 bg-[url('/scroll.svg')] bg-repeat"></div>
      <Card className="w-full max-w-sm animate-fade-in-up bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center">
           <div className="flex items-center justify-center gap-2 mb-4">
                <KathaLogo className="h-8 w-8 text-primary" />
                <h1 className="font-sans text-4xl font-bold tracking-tighter">
                Katha
                </h1>
            </div>
          <CardTitle className="text-2xl">Create an Account</CardTitle>
          <CardDescription>Join the adventure! It only takes a minute.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" onClick={handleSignUp} disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
            {isLoading ? 'Signing Up...' : 'Sign Up'}
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log In
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
