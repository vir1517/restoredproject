
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FindStory } from '@/components/FindStory';
import { stories, type Story } from '@/data/stories';
import { Compass, BookCopy, Dices } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [user] = useAuthState(auth);
  const { toast } = useToast();
  const router = useRouter();
  const [featuredStory, setFeaturedStory] = useState<Story | null>(null);

  useEffect(() => {
    // Select a random story as the featured one for the day
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const featured = stories[dayOfYear % stories.length];
    setFeaturedStory(featured);
  }, []);

  const handleRandomStory = () => {
    const randomIndex = Math.floor(Math.random() * stories.length);
    const randomStory = stories[randomIndex];
    toast({
      title: "Spinning the globe...",
      description: `You've landed on "${randomStory.name}"!`
    })
    router.push(`/story-found/${encodeURIComponent(randomStory.name)}`);
  }
  
  const handleTrendingTales = () => {
    toast({
      title: "Coming Soon!",
      description: "This feature is still being written into the stars. Check back later!",
    });
  }

  const greeting = user ? `Welcome back, ${user.displayName?.split(' ')[0] || 'Explorer'}` : 'Welcome, Explorer';

  return (
    <div className="flex-1 space-y-6 md:space-y-8 animate-fade-in-up">
      {/* Hero Banner */}
      <section className="rounded-lg bg-gradient-to-br from-amber-50 via-green-50 to-amber-100 dark:from-stone-800/70 dark:via-green-950/50 dark:to-stone-900/70 p-6 md:p-8 text-center shadow-inner border border-black/5">
         <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-amber-900 dark:text-amber-100">{greeting}</h1>
            <p className="text-muted-foreground mt-2 max-w-lg mx-auto font-serif italic text-amber-800/80 dark:text-amber-200/80">What new story will you uncover today?</p>
         </div>
      </section>

      {/* Quick Action Cards */}
      <section>
         <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center text-center gap-3 sm:gap-4">
                     <div className="flex items-center justify-center rounded-full bg-primary/10 p-3">
                        <Compass className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-sm sm:text-base">Find a Story Near Me</h3>
                    <FindStory />
                </CardContent>
            </Card>
             <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center text-center gap-3 sm:gap-4">
                    <div className="flex items-center justify-center rounded-full bg-accent/10 p-3">
                        <BookCopy className="h-6 w-6 text-accent" />
                    </div>
                    <h3 className="font-semibold text-sm sm:text-base">Trending Tales</h3>
                    <Button variant="secondary" size="sm" onClick={handleTrendingTales}>See What's Popular</Button>
                </CardContent>
            </Card>
             <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center text-center gap-3 sm:gap-4">
                     <div className="flex items-center justify-center rounded-full bg-primary/10 p-3">
                        <Dices className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-sm sm:text-base">Random Story Spin</h3>
                    <Button size="sm" onClick={handleRandomStory}>Surprise Me</Button>
                </CardContent>
            </Card>
        </div>
      </section>

      {/* Featured Story */}
      {featuredStory && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Featured Story of the Day</h2>
          <Link href={`/story-found/${encodeURIComponent(featuredStory.name)}`}>
            <Card className="overflow-hidden transition-shadow hover:shadow-lg">
                <div className="md:flex">
                    <div className="md:w-1/3 relative min-h-48">
                         <Image
                            src={featuredStory.imageUrl || 'https://picsum.photos/seed/default/600/400'}
                            alt={featuredStory.name}
                            fill
                            className="object-cover"
                            data-ai-hint="featured story"
                         />
                    </div>
                    <div className="md:w-2/3">
                        <CardHeader>
                            <CardTitle>{featuredStory.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <CardDescription className="line-clamp-3 font-serif italic">
                                {featuredStory.story}
                            </CardDescription>
                            <Button variant="link" className="px-0 mt-2">
                                Read the full story
                            </Button>
                        </CardContent>
                    </div>
                </div>
            </Card>
          </Link>
        </section>
      )}
    </div>
  );
}
