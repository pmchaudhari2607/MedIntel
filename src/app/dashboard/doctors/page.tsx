
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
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
  KeyRound,
  PlayCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MUMBAI_CENTER = { lat: 19.0760, lng: 72.8777 };

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const LIBRARIES: ("places")[] = ["places"];

// Mock data for Demo Mode
const MOCK_HOSPITALS = [
  {
    place_id: "mock_1",
    name: "City General Hospital",
    vicinity: "Bandra West, Mumbai",
    rating: 4.8,
    types: ["hospital"],
    geometry: { location: { lat: () => 19.0544, lng: () => 72.8402, lat_val: 19.0544, lng_val: 72.8402 } }
  },
  {
    place_id: "mock_2",
    name: "Sunrise Medical Center",
    vicinity: "Andheri East, Mumbai",
    rating: 4.5,
    types: ["clinic"],
    geometry: { location: { lat: () => 19.1136, lng: () => 72.8697, lat_val: 19.1136, lng_val: 72.8697 } }
  },
  {
    place_id: "mock_3",
    name: "Global Heart Institute",
    vicinity: "Worli, Mumbai",
    rating: 4.9,
    types: ["hospital"],
    geometry: { location: { lat: () => 19.0176, lng: () => 72.8161, lat_val: 19.0176, lng_val: 72.8161 } }
  }
];

export default function DoctorsPage() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  const isInvalidKey = !apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

  const [isDemoMode, setIsDemoMode] = useState(false);
  
  // Use stable options for the loader to prevent "Loader must not be called again" error
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    libraries: LIBRARIES
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [center, setCenter] = useState(MUMBAI_CENTER);
  const [searchTerm, setSearchTerm] = useState('');
  const [places, setPlaces] = useState<any[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<any | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Load mock data if in demo mode
  useEffect(() => {
    if (isDemoMode) {
      setPlaces(MOCK_HOSPITALS);
    }
  }, [isDemoMode]);

  const searchNearbyHospitals = useCallback((mapInstance: google.maps.Map, location: google.maps.LatLngLiteral) => {
    if (isDemoMode) return;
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
  }, [isLoaded, searchTerm, isDemoMode]);

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
    searchNearbyHospitals(mapInstance, center);
  }, [center, searchNearbyHospitals]);

  const handleCardClick = (place: any) => {
    const lat = typeof place.geometry.location.lat === 'function' ? place.geometry.location.lat() : place.geometry.location.lat_val;
    const lng = typeof place.geometry.location.lng === 'function' ? place.geometry.location.lng() : place.geometry.location.lng_val;
    
    if (map) {
      map.panTo({ lat, lng });
      map.setZoom(15);
    }
    setSelectedPlace(place);
  };

  const getDirections = (place: any) => {
    const lat = typeof place.geometry.location.lat === 'function' ? place.geometry.location.lat() : place.geometry.location.lat_val;
    const lng = typeof place.geometry.location.lng === 'function' ? place.geometry.location.lng() : place.geometry.location.lng_val;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  if (isInvalidKey && !isDemoMode) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-fade-in px-4">
        <div className="p-8 bg-amber-50 rounded-3xl border border-amber-200 max-w-lg shadow-sm">
          <KeyRound className="w-16 h-16 text-amber-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-amber-900">API Key Required</h2>
          <p className="text-amber-800 mt-4 text-sm leading-relaxed">
            Please add your key to the <strong>.env</strong> file under <strong>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</strong>.
          </p>
          
          <div className="flex flex-col gap-3 mt-8">
            <Button 
              className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white h-12"
              onClick={() => window.location.reload()}
            >
              Check Again
            </Button>
            <Button 
              variant="outline"
              className="w-full rounded-xl border-amber-200 text-amber-700 bg-white hover:bg-amber-50 h-12"
              onClick={() => setIsDemoMode(true)}
            >
              <PlayCircle className="w-4 h-4 mr-2" />
              Try Demo Mode
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Doctor Finder 
            {isDemoMode && <span className="ml-3 text-sm bg-primary/20 text-primary px-3 py-1 rounded-full uppercase tracking-widest font-bold">Demo</span>}
          </h1>
          <p className="text-muted-foreground">Find the nearest healthcare professionals and clinics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
            <Input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search hospitals or specialists..." 
              className="h-12 pl-12 rounded-2xl bg-white border-muted shadow-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && map) searchNearbyHospitals(map, center);
              }}
              disabled={isDemoMode}
            />
          </div>

          <div className="space-y-4">
            {isSearching ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="text-muted-foreground font-medium">Searching...</p>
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
                  <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6">
                    <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center shrink-0">
                      <Hospital className="w-8 h-8 text-primary" />
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="text-lg font-bold line-clamp-1">{place.name}</h3>
                          <p className="text-sm text-muted-foreground">{place.vicinity}</p>
                        </div>
                        {place.rating && (
                          <div className="flex items-center gap-1 text-amber-500">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="text-sm font-bold text-foreground">{place.rating}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button className="rounded-xl h-9 text-xs" onClick={(e) => { e.stopPropagation(); getDirections(place); }}>
                          <NavIcon className="w-3 h-3 mr-2" />
                          Directions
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
                zoom={13}
                onLoad={onMapLoad}
                options={{
                  disableDefaultUI: false,
                  zoomControl: true,
                }}
              >
                {places.map((place, i) => {
                  const lat = typeof place.geometry.location.lat === 'function' ? place.geometry.location.lat() : place.geometry.location.lat_val;
                  const lng = typeof place.geometry.location.lng === 'function' ? place.geometry.location.lng() : place.geometry.location.lng_val;
                  
                  return (
                    <Marker
                      key={place.place_id || i}
                      position={{ lat, lng }}
                      onClick={() => setSelectedPlace(place)}
                    />
                  );
                })}

                {selectedPlace && (
                  <InfoWindow
                    position={{
                      lat: typeof selectedPlace.geometry.location.lat === 'function' ? selectedPlace.geometry.location.lat() : selectedPlace.geometry.location.lat_val,
                      lng: typeof selectedPlace.geometry.location.lng === 'function' ? selectedPlace.geometry.location.lng() : selectedPlace.geometry.location.lng_val
                    }}
                    onCloseClick={() => setSelectedPlace(null)}
                  >
                    <div className="p-2 max-w-[200px]">
                      <h4 className="font-bold text-sm">{selectedPlace.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1 mb-2">{selectedPlace.vicinity}</p>
                      <Button size="sm" className="h-7 w-full text-[10px]" onClick={() => getDirections(selectedPlace)}>
                        Directions
                      </Button>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            ) : isDemoMode ? (
              <div className="w-full h-full bg-slate-100 flex items-center justify-center p-8 text-center">
                <div className="p-6 bg-white rounded-2xl shadow-sm">
                  <Hospital className="w-10 h-10 text-primary mx-auto mb-4" />
                  <p className="font-bold">Map Preview (Demo)</p>
                  <p className="text-xs text-muted-foreground mt-2">Markers are visible in the list below.</p>
                </div>
              </div>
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
