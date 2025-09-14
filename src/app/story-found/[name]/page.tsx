
"use client";

import { stories } from '@/data/stories';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Home, BookOpen, ArrowRight } from 'lucide-react';
import Image from 'next/image';

export default function StoryFoundPage({ params }: { params: { name: string } }) {
  const storyName = decodeURIComponent(params.name);
  const story = stories.find((s) => s.name === storyName);

  if (!story) {
    return (
      <div className="flex flex-1 items-center justify-center p-4">
        <Card className="w-full max-w-md animate-fade-in-up">
          <CardHeader>
            <CardTitle>Story Not Found</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <p>The story you are looking for could not be found.</p>
            <Link href="/discover">
              <Button>
                <Home className="mr-2 h-4 w-4" />
                Back to Discover
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
     <div className="flex flex-1 flex-col items-center justify-center p-4 animate-fade-in-up">
        <Card className="w-full max-w-lg overflow-hidden">
             <CardHeader className="text-center">
             <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-3 mx-auto mb-3">
                <BookOpen className="h-8 w-8 text-primary" />
              </div>
            <CardTitle className="text-3xl font-bold">Story Found!</CardTitle>
             <CardDescription>
                You've discovered "{story.name}".
            </CardDescription>
          </CardHeader>
           {story.imageUrl && (
              <div className="relative aspect-video w-full">
                <Image
                  src={story.imageUrl}
                  alt={story.name}
                  fill
                  className="object-cover"
                  quality={80}
                  data-ai-hint="story background"
                  priority
                />
              </div>
            )}
            <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">Ready to begin your adventure?</p>
            </CardContent>
            <CardFooter className="flex-col gap-4">
                 <Link href={`/story/${encodeURIComponent(story.name)}`} className="w-full">
                    <Button size="lg" className="w-full">
                        Read Story
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </Link>
                <Link href="/discover">
                    <Button variant="ghost">
                        Find Another Story
                    </Button>
                </Link>
            </CardFooter>
        </Card>
    </div>
  );
}
