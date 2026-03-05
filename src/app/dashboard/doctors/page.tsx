
"use client";

import { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  MapPin, 
  Star, 
  Navigation as NavIcon,
  Hospital,
  Loader2,
  AlertCircle,
  ExternalLink,
  KeyRound
} from 'lucide-react';
import { cn } from '@/lib/utils';

const INDIA_CENTER = { lat: 20.5937, lng: 78.9629 };
const MUMBAI_CENTER = { lat: 19.0760, lng: 72.8777 };

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const libraries: ("places")[] = ["places"];

export default function DoctorsPage() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey || '',
    libraries
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [center, setCenter] = useState(INDIA_CENTER);
  const [zoom, setZoom] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');
  const [places, setPlaces] = useState<google.maps.places.PlaceResult[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<google.maps.places.PlaceResult | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Detect user location
  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLoc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCenter(userLoc);
          setZoom(13);
          setIsLocating(false);
        },
        () => {
          setCenter(MUMBAI_CENTER);
          setZoom(12);
          setIsLocating(false);
        }
      );
    } else {
      setCenter(MUMBAI_CENTER);
      setZoom(12);
    }
  }, []);

  const searchNearbyHospitals = useCallback((mapInstance: google.maps.Map, location: google.maps.LatLngLiteral) => {
    if (!isLoaded || !window.google) return;

    setIsSearching(true);
    const service = new google.maps.places.PlacesService(mapInstance);
    const request: google.maps.places.PlaceSearchRequest = {
      location: new google.maps.LatLng(location.lat, location.lng),
      radius: 5000,
      type: 'hospital',
      keyword: searchTerm || 'doctor clinic'
    };

    service.nearbySearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        setPlaces(results);
      }
      setIsSearching(false);
    });
  }, [isLoaded, searchTerm]);

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
    if (center !== INDIA_CENTER) {
      searchNearbyHospitals(mapInstance, center);
    }
  }, [center, searchNearbyHospitals]);

  const handleCardClick = (place: google.maps.places.PlaceResult) => {
    if (!place.geometry?.location || !map) return;
    
    const loc = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng()
    };
    
    map.panTo(loc);
    map.setZoom(15);
    setSelectedPlace(place);
  };

  const getDirections = (place: google.maps.places.PlaceResult) => {
    if (!place.geometry?.location) return;
    const lat = place.geometry.location.lat();
    const lng = place.geometry.location.lng();
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  if (!apiKey || apiKey === 'YOUR_VALID_GOOGLE_MAPS_API_KEY_HERE') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-fade-in">
        <div className="p-8 bg-amber-50 rounded-3xl border border-amber-200 max-w-lg shadow-sm">
          <KeyRound className="w-16 h-16 text-amber-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-amber-900">Google Maps API Key Required</h2>
          <p className="text-amber-800 mt-4 text-sm leading-relaxed">
            To enable the Doctor Finder, please add a valid Google Maps API key to your <strong>.env</strong> file.
          </p>
          <div className="bg-white/60 p-4 rounded-2xl mt-6 text-left border text-xs font-mono break-all">
            NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza...
          </div>
          <ul className="text-left text-amber-800 mt-6 space-y-3 text-xs list-disc pl-5">
            <li>Ensure the key starts with <strong>AIza</strong>.</li>
            <li>Enable <strong>Maps JavaScript API</strong> and <strong>Places API</strong> in Google Cloud Console.</li>
            <li>Allow domains: <strong>localhost</strong>, <strong>*.firebaseapp.com</strong>, <strong>*.cloudworkstations.dev</strong>.</li>
          </ul>
          <Button 
            className="mt-8 w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white"
            onClick={() => window.location.reload()}
          >
            I've updated the key, reload page
          </Button>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-fade-in">
        <div className="p-8 bg-destructive/10 rounded-3xl border border-destructive/20 max-w-lg shadow-sm">
          <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-destructive">InvalidKeyMapError</h2>
          <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
            The Google Maps API key provided is invalid or has expired.
          </p>
          <div className="bg-white/50 p-4 rounded-2xl mt-6 text-left border">
            <p className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-widest">Troubleshooting Checklist:</p>
            <ul className="text-xs text-muted-foreground space-y-2 list-disc pl-4">
              <li>Check for typos in <strong>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</strong>.</li>
              <li>Verify the API key is active in <a href="https://console.cloud.google.com/google/maps-apis/credentials" target="_blank" className="underline font-bold">Cloud Console</a>.</li>
              <li>Ensure the <strong>Maps JavaScript API</strong> is explicitly enabled.</li>
              <li>Wait a few minutes for new keys to propagate globally.</li>
            </ul>
          </div>
          <Button 
            variant="outline" 
            className="mt-8 w-full rounded-xl border-destructive/20 text-destructive hover:bg-destructive/10"
            onClick={() => window.location.reload()}
          >
            Retry Loading
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Intelligent Doctor Finder</h1>
          <p className="text-muted-foreground">Real-time hospital and clinic tracking across India.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
            <Input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search local clinics or medical centers..." 
              className="h-12 pl-12 rounded-2xl bg-white border-muted shadow-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && map) searchNearbyHospitals(map, center);
              }}
            />
          </div>

          <div className="space-y-4">
            {isSearching ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="text-muted-foreground font-medium">Fetching nearby medical centers...</p>
              </div>
            ) : places.length === 0 ? (
              <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed">
                <Hospital className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-20" />
                <p className="text-muted-foreground">No hospitals found nearby. Try searching for a specific area.</p>
              </div>
            ) : (
              places.map((place, i) => (
                <Card 
                  key={place.place_id || i} 
                  className={cn(
                    "border-none shadow-md overflow-hidden hover:shadow-lg transition-all group cursor-pointer",
                    selectedPlace?.place_id === place.place_id && "ring-2 ring-primary"
                  )}
                  onClick={() => handleCardClick(place)}
                >
                  <CardContent className="p-0 flex flex-col md:flex-row">
                    <div className="w-full md:w-48 bg-accent/30 relative flex items-center justify-center p-6">
                      <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-md bg-white flex items-center justify-center">
                        {place.icon ? (
                          <img src={place.icon} alt="Icon" className="w-10 h-10 grayscale opacity-50" />
                        ) : (
                          <Hospital className="w-10 h-10 text-primary" />
                        )}
                      </div>
                    </div>
                    <div className="flex-grow p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-1">{place.name}</h3>
                            <p className="text-sm font-medium text-primary">{place.types?.[0]?.replace('_', ' ')}</p>
                          </div>
                          {place.rating && (
                            <div className="flex items-center gap-1 text-amber-500">
                              <Star className="w-4 h-4 fill-current" />
                              <span className="text-sm font-bold text-foreground">{place.rating}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-4">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            <span className="line-clamp-1">{place.vicinity}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button className="flex-grow rounded-xl" onClick={(e) => { e.stopPropagation(); getDirections(place); }}>
                          <NavIcon className="w-4 h-4 mr-2" />
                          Get Directions
                        </Button>
                        <Button variant="outline" className="rounded-xl border-muted" onClick={(e) => { e.stopPropagation(); handleCardClick(place); }}>
                          View on Map
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-md overflow-hidden h-[400px] lg:h-[600px] sticky top-8">
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={center}
                zoom={zoom}
                onLoad={onMapLoad}
                options={{
                  disableDefaultUI: false,
                  zoomControl: true,
                  styles: [
                    {
                      featureType: "poi.business",
                      elementType: "labels",
                      stylers: [{ visibility: "off" }]
                    }
                  ]
                }}
              >
                <Marker 
                  position={center} 
                  icon={{
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor: "#10b981",
                    fillOpacity: 1,
                    strokeWeight: 2,
                    strokeColor: "#ffffff"
                  }}
                  title="Your Location"
                />

                {places.map((place, i) => (
                  <Marker
                    key={place.place_id || i}
                    position={{
                      lat: place.geometry?.location?.lat() || 0,
                      lng: place.geometry?.location?.lng() || 0
                    }}
                    onClick={() => setSelectedPlace(place)}
                    animation={selectedPlace?.place_id === place.place_id ? google.maps.Animation.BOUNCE : undefined}
                    title={place.name}
                  />
                ))}

                {selectedPlace && selectedPlace.geometry?.location && (
                  <InfoWindow
                    position={{
                      lat: selectedPlace.geometry.location.lat(),
                      lng: selectedPlace.geometry.location.lng()
                    }}
                    onCloseClick={() => setSelectedPlace(null)}
                  >
                    <div className="p-2 min-w-[200px]">
                      <h4 className="font-bold text-sm mb-1">{selectedPlace.name}</h4>
                      <p className="text-xs text-muted-foreground mb-3">{selectedPlace.vicinity}</p>
                      <div className="flex gap-2">
                        <Button size="sm" className="h-7 text-[10px] rounded-lg w-full" onClick={() => getDirections(selectedPlace)}>
                          Directions
                        </Button>
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            ) : (
              <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" />
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
