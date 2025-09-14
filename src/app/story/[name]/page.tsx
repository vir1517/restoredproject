
"use client";

import { useEffect, useRef } from 'react';
import { stories } from '@/data/stories';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Home, BookOpen } from 'lucide-react';
import Image from 'next/image';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';

export default function StoryPage({ params }: { params: { name: string } }) {
  const storyName = decodeURIComponent(params.name);
  const story = stories.find((s) => s.name === storyName);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [user] = useAuthState(auth);
  const hasRecordedHistory = useRef(false);

  useEffect(() => {
    // This effect is just for potential future use, like auto-playing.
    // The history recording is now handled solely in the onPlay event.
  }, [story]);


  const recordStoryHistory = async () => {
    if (user && story && !hasRecordedHistory.current) {
        hasRecordedHistory.current = true; // Prevent multiple records for one listening session
      try {
        const historyRef = collection(db, 'storyHistory');
        const q = query(historyRef, where('userId', '==', user.uid), where('storyName', '==', story.name));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          // If no record exists for this user and story, create a new one.
          await addDoc(historyRef, {
            userId: user.uid,
            storyName: story.name,
            listenedAt: serverTimestamp(),
          });
        } else {
          // If a record already exists, update its timestamp to mark it as the most recent.
          const docId = querySnapshot.docs[0].id;
          await updateDoc(doc(db, 'storyHistory', docId), {
              listenedAt: serverTimestamp()
          });
        }
      } catch (error) {
        console.error("Error recording story history:", error);
      }
    }
  };

  if (!story) {
    return (
      <div className="flex flex-1 items-center justify-center p-4">
        <Card className="w-full max-w-md animate-fade-in-up">
          <CardHeader>
            <CardTitle>Story Not Found</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <p>The story you are looking for could not be found.</p>
            <Link href="/home">
              <Button>
                <Home className="mr-2 h-4 w-4" />
                Find a New Tale
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
     <div className="flex flex-1 flex-col animate-fade-in-up">
      <div className="container mx-auto max-w-3xl py-6 sm:py-10">
        <Card className="overflow-hidden">
          <CardHeader className="text-center">
             <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-3 mx-auto mb-3">
                <BookOpen className="h-8 w-8 text-primary" />
              </div>
            <CardTitle className="text-3xl font-bold">{story.name}</CardTitle>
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
          <CardContent className="p-6 md:p-8">
            <p className="whitespace-pre-wrap text-left text-lg leading-relaxed text-foreground/90 font-serif">
              {story.story}
            </p>
            {story.audioUrl && (
              <div className="mt-8 pt-6 border-t">
                 <h3 className="mb-4 text-center font-semibold text-muted-foreground">Listen to the Story</h3>
                <audio 
                  ref={audioRef} 
                  controls 
                  autoPlay
                  className="w-full"
                  onPlay={recordStoryHistory}
                >
                  <source src={story.audioUrl} type="audio/mpeg" />
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}
          </CardContent>
        </Card>

         <div className="mt-8 flex justify-center">
            <Link href="/home">
                <Button className="rounded-full shadow-lg">
                    <Home className="mr-2 h-4 w-4" />
                    Back to Home
                </Button>
            </Link>
        </div>
      </div>
    </div>
  );
}
