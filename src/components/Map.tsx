
"use client";

import 'leaflet/dist/leaflet.css';
import { type Story } from '@/data/stories';
import { type Era } from '@/app/discover/page';
import { useRouter } from 'next/navigation';
import L, { type Map as LeafletMap } from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import { Loader2, LocateFixed } from 'lucide-react';
import ReactDOMServer from 'react-dom/server';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { KathaLogo } from './KathaLogo';

// This is the correct way to fix the default icon issue with Leaflet and React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Custom Icon for stories
const createCustomIcon = () => {
    const iconHtml = ReactDOMServer.renderToString(
      <div className="relative">
        <div 
          className="w-10 h-10 rounded-full flex items-center justify-center border-2 shadow-lg bg-sidebar-background border-primary animate-glow-primary"
        >
          <KathaLogo 
            className="h-5 w-5 text-sidebar-foreground"
          />
        </div>
        <div 
          className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-primary"
        ></div>
      </div>
    );
  
    return L.divIcon({
      html: iconHtml,
      className: 'bg-transparent border-0',
      iconSize: [40, 48],
      iconAnchor: [20, 48],
      popupAnchor: [0, -48],
    });
  };

const mapThemes: Record<Era, {url: string, attribution: string}> = {
    'Ancient': {
        url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    },
    'Mughal': {
        url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    },
    'British Raj': {
        url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    },
    'Modern': {
        url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    },
    'All': {
        url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }
}

interface MapProps {
    stories: Story[];
    era: Era;
}

export default function Map({ stories, era }: MapProps) {
  const router = useRouter();
  const { toast } = useToast();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const handlePinClick = (story: Story) => {
    router.push(`/story-found/${encodeURIComponent(story.name)}`);
  };

  const centerOnUser = () => {
      if (!mapRef.current) return;
      
      toast({ title: "Finding your location..." });
      
      navigator.geolocation.getCurrentPosition(
          (position) => {
              const { latitude, longitude } = position.coords;
              mapRef.current?.flyTo([latitude, longitude], 13);
          },
          (error) => {
              console.error("Geolocation Error:", error.message);
              toast({
                  title: "Location Error",
                  description: "Could not get your location. Please ensure you've granted permission.",
                  variant: "destructive",
              });
          },
          { enableHighAccuracy: true }
      );
  }

  // Initialize map
  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [20, 0], // Default center
        zoom: 2,
        scrollWheelZoom: true,
      });
      
      mapRef.current = map;
      
      const theme = mapThemes[era] || mapThemes['All'];
      tileLayerRef.current = L.tileLayer(theme.url, { attribution: theme.attribution }).addTo(map);
      
      setIsLoaded(true);

      // Try to auto-center on user's location
      navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            mapRef.current?.flyTo([latitude, longitude], 6);
        },
        () => {
            // Fails silently if location is not available on load
        }
      );
    }
    
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update map theme when era changes
  useEffect(() => {
    if (tileLayerRef.current && mapRef.current) {
        const theme = mapThemes[era] || mapThemes['All'];
        tileLayerRef.current.setUrl(theme.url);
        // Correctly update attribution
        if (mapRef.current.attributionControl) {
            mapRef.current.attributionControl.setPrefix(theme.attribution);
        }
    }
  }, [era]);


  // Update markers when stories array changes
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    const customIcon = createCustomIcon();

    stories.forEach((story) => {
        const marker = L.marker([story.latitude, story.longitude], { icon: customIcon }).addTo(mapRef.current!);
        marker.on('click', () => {
          handlePinClick(story);
        });
        markersRef.current.push(marker);
    });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stories]);

  return (
    <div className="relative h-full w-full">
        {!isLoaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-muted">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )}
         <Button
            onClick={centerOnUser}
            size="icon"
            variant="secondary"
            className="absolute top-2 right-2 z-[1000] shadow-lg rounded-full h-10 w-10"
        >
            <LocateFixed className="h-5 w-5" />
            <span className="sr-only">Center on Me</span>
        </Button>
        <div ref={mapContainerRef} className="h-full w-full z-0" />
    </div>
  );
}
