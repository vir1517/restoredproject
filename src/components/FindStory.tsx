
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Compass, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { stories, type Story } from '@/data/stories';

// Haversine formula to calculate distance between two lat/lon points
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
};

const findNearestStory = (latitude: number, longitude: number) => {
    let nearestStory: Story | null = null;
    let minDistance = Infinity;

    stories.forEach(story => {
      const distance = getDistance(latitude, longitude, story.latitude, story.longitude);
      if (distance < minDistance) {
        minDistance = distance;
        nearestStory = story;
      }
    });

    return nearestStory;
};

export function FindStory() {
  const router = useRouter();
  const { toast } = useToast();
  const [isFinding, setIsFinding] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  const handleFindStoryClick = () => {
    setIsFinding(true);
    toast({
      title: 'Finding your location...',
      description: 'Please wait while we pinpoint your position.',
    });

    if (!navigator.geolocation) {
      setIsFinding(false);
      toast({
        title: 'Location Not Supported',
        description: 'Your browser does not support geolocation.',
        variant: 'destructive',
      });
      return;
    }
    
    // Clear any previous watch
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        // Success
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }

        setIsFinding(false);
        const { latitude, longitude } = position.coords;
        const nearestStory = findNearestStory(latitude, longitude);

        if (nearestStory) {
          toast({
            title: 'Story Found!',
            description: `We found a story near you: "${nearestStory.name}"`,
          });
          router.push(`/story-found/${encodeURIComponent(nearestStory.name)}`);
        } else {
          toast({
            title: 'No Stories Found',
            description: "We couldn't find any stories in our database. Try exploring the map!",
            variant: 'default',
          });
        }
      },
      (error) => {
        // Error
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
        setIsFinding(false);
        
        let description = "An unexpected error occurred while fetching your location.";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            description = "You've blocked location access. Please enable it in your browser settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            description = "Your position is currently unavailable. Try again in a moment or from a different location.";
            break;
          case error.TIMEOUT:
            description = "The request to get your location timed out.";
            break;
        }
        toast({
          title: 'Location Search Failed',
          description: description,
          variant: 'destructive',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000, // 10 seconds timeout for the attempt
        maximumAge: 0,
      }
    );
  };

   // Cleanup effect to clear the watch if the component unmounts
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return (
    <Button size="sm" className="w-full max-w-xs" onClick={handleFindStoryClick} disabled={isFinding}>
      {isFinding ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Compass className="mr-2 h-4 w-4" />
      )}
      {isFinding ? 'Finding...' : 'Find Story'}
    </Button>
  );
}
