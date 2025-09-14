
"use client";

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { stories, type Story } from '@/data/stories';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';

const Map = dynamic(() => import('@/components/Map'), { ssr: false });

const eras = ['All', 'Ancient', 'Mughal', 'British Raj', 'Modern'];
export type Era = (typeof eras)[number];


export default function DiscoverPage() {
  const [user] = useAuthState(auth);
  const [selectedEraIndex, setSelectedEraIndex] = useState(0);

  const handleSliderChange = (value: number[]) => {
    setSelectedEraIndex(value[0]);
  };

  const selectedEra = eras[selectedEraIndex];
  
  const filteredStories = stories.filter(story => 
    selectedEra === 'All' || story.era === selectedEra
  );

  const eraLabel = selectedEra === 'All' ? 'Choose Era' : `${selectedEra} Era`;
  
  return (
    <div className="flex-1 space-y-6 md:space-y-8 animate-fade-in-up">
      {/* Hero Banner */}
      <section className="rounded-lg bg-gradient-to-br from-amber-50 via-green-50 to-amber-100 dark:from-stone-800/70 dark:via-green-950/50 dark:to-stone-900/70 p-6 md:p-8 text-center shadow-inner border border-black/5">
         <div className="relative z-10">
            <p className="text-muted-foreground mt-2 max-w-lg mx-auto font-serif italic text-amber-800/80 dark:text-amber-200/80">Explore the world, one story at a time.</p>
         </div>
      </section>

      {/* Discover Section */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle>Discover Stories by Era</CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            {/* Era Slider */}
            <div className="px-4 sm:px-6 py-4">
              <div className="text-center mb-2">
                <span className="font-semibold text-lg">{eraLabel}</span>
              </div>
              <Slider
                defaultValue={[0]}
                min={0}
                max={eras.length - 1}
                step={1}
                onValueChange={handleSliderChange}
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                {eras.map((era) => (
                  <span key={era}>{era}</span>
                ))}
              </div>
            </div>

            {/* Map Section */}
            <div className="px-0 sm:px-2">
              <div className="w-full aspect-square min-h-0 overflow-hidden rounded-b-lg sm:rounded-lg">
                <Map stories={filteredStories} era={selectedEra as Era} />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
