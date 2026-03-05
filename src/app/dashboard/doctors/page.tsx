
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
  PlayCircle,
  AlertCircle,
  CheckCircle2,
  ExternalLink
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
  const isInvalidKey = !apiKey || apiKey.includes('YOUR_');

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    libraries: LIBRARIES
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [places, setPlaces] = useState<any[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<any | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Attempt to get user location
  useEffect(() => {
    if ("geolocation" in navigator && !isDemoMode) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          console.log("Geolocation access denied, using default.");
          setUserLocation(MUMBAI_CENTER);
        }
      );
    } else {
      setUserLocation(MUMBAI_CENTER);
    }
  }, [isDemoMode]);

  // Load mock data if in demo mode
  useEffect(() => {
    if (isDemoMode) {
      setPlaces(MOCK_HOSPITALS);
      setApiError(null);
    }
  }, [isDemoMode]);

  const searchNearbyHospitals = useCallback((mapInstance: google.maps.Map, location: google.maps.LatLngLiteral) => {
    if (isDemoMode) return;
    if (!isLoaded || !window.google) return;

    setIsSearching(true);
    setApiError(null);
    
    try {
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
        } else if (status === google.maps.places.PlacesServiceStatus.REQUEST_DENIED) {
          setApiError('Legacy API Not Enabled');
        } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
          setPlaces([]);
        }
        setIsSearching(false);
      });
    } catch (err) {
      console.error("Places search error:", err);
      setIsSearching(false);
    }
  }, [isLoaded, searchTerm, isDemoMode]);

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
    if (userLocation) {
      searchNearbyHospitals(mapInstance, userLocation);
    }
  }, [userLocation, searchNearbyHospitals]);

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

  if ((isInvalidKey || apiError || loadError) && !isDemoMode) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-8 text-center animate-fade-in px-4">
        <div className="p-10 bg-white rounded-[2.5rem] border shadow-2xl max-w-2xl w-full">
          <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <KeyRound className="w-10 h-10 text-amber-600" />
          </div>
          
          <h2 className="text-3xl font-bold text-foreground">
            {apiError === 'Legacy API Not Enabled' ? 'Places API Not Enabled' : 'Google Maps Setup Required'}
          </h2>
          
          <div className="mt-8 space-y-6 text-left">
            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
              <p className="text-amber-900 font-bold mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Action Required in Google Cloud Console:
              </p>
              <ul className="space-y-3 text-sm text-amber-800">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-amber-200 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black">1</div>
                  <span>Enable <b>Maps JavaScript API</b></span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-amber-200 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black">2</div>
                  <span>Enable the standard <b>Places API</b> (Note: Must be the legacy "Places API", not just the New one)</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-amber-200 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black">3</div>
                  <span>Ensure your API key is correctly saved in the <b>.env</b> file</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <Button 
                asChild
                className="w-full rounded-2xl h-14 bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20"
              >
                <a href="https://console.cloud.google.com/google/maps-apis/library" target="_blank">
                  Open Google Cloud Console
                  <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline"
                  className="rounded-2xl h-14 border-muted hover:bg-accent"
                  onClick={() => window.location.reload()}
                >
                  Verify Setup
                </Button>
                <Button 
                  variant="secondary"
                  className="rounded-2xl h-14 bg-accent text-primary hover:bg-accent/80 font-bold"
                  onClick={() => setIsDemoMode(true)}
                >
                  <PlayCircle className="w-4 h-4 mr-2" />
                  Try Demo Mode
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Doctor Finder 
            {isDemoMode && <span className="ml-3 text-sm bg-primary/20 text-primary px-3 py-1 rounded-full uppercase tracking-widest font-bold">Demo</span>}
          </h1>
          <p className="text-muted-foreground">Find the nearest healthcare professionals and clinics based on your symptoms.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative group">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search hospitals or specialists (e.g. Cardiologist, Dentist)..." 
              className="h-14 pl-12 rounded-2xl bg-white border-muted shadow-sm focus:ring-2 focus:ring-primary/20"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && map && userLocation) searchNearbyHospitals(map, userLocation);
              }}
              disabled={isDemoMode}
            />
          </div>

          <div className="space-y-4">
            {isSearching ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 bg-white/50 rounded-3xl border border-dashed">
                <Loader2 className="w-12 h-12 animate-spin text-primary opacity-50" />
                <p className="text-muted-foreground font-medium animate-pulse">Scanning nearby healthcare facilities...</p>
              </div>
            ) : places.length > 0 ? (
              places.map((place, i) => (
                <Card 
                  key={place.place_id || i} 
                  className={cn(
                    "border-none shadow-md overflow-hidden hover:shadow-xl transition-all group cursor-pointer active:scale-[0.98]",
                    selectedPlace?.place_id === place.place_id && "ring-2 ring-primary bg-accent/30"
                  )}
                  onClick={() => handleCardClick(place)}
                >
                  <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6">
                    <div className="w-16 h-16 rounded-[1.25rem] bg-accent flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Hospital className="w-8 h-8 text-primary" />
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="text-xl font-bold line-clamp-1 group-hover:text-primary transition-colors">{place.name}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" />
                            {place.vicinity}
                          </p>
                        </div>
                        {place.rating && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full text-amber-600 border border-amber-100">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span className="text-sm font-bold">{place.rating}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-3 mt-4">
                        <Button className="rounded-xl h-10 px-6 font-bold" onClick={(e) => { e.stopPropagation(); getDirections(place); }}>
                          <NavIcon className="w-4 h-4 mr-2" />
                          Directions
                        </Button>
                        <Button variant="ghost" className="rounded-xl h-10 text-primary font-bold hover:bg-primary/10">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed">
                <p className="text-muted-foreground">No hospitals found nearby. Try adjusting your search or location.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-2xl overflow-hidden h-[500px] lg:h-[700px] sticky top-8 rounded-3xl">
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={userLocation || MUMBAI_CENTER}
                zoom={13}
                onLoad={onMapLoad}
                options={{
                  disableDefaultUI: false,
                  zoomControl: true,
                  styles: [
                    {
                      featureType: "poi.business",
                      stylers: [{ visibility: "off" }]
                    }
                  ]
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
                      animation={google.maps.Animation.DROP}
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
                    <div className="p-3 max-w-[240px]">
                      <h4 className="font-bold text-base mb-1">{selectedPlace.name}</h4>
                      <p className="text-xs text-muted-foreground mb-3">{selectedPlace.vicinity}</p>
                      <Button size="sm" className="h-9 w-full rounded-lg" onClick={() => getDirections(selectedPlace)}>
                        Get Directions
                      </Button>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            ) : isDemoMode ? (
              <div className="w-full h-full bg-slate-50 flex flex-col items-center justify-center p-8 text-center gap-6">
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center animate-pulse">
                  <Hospital className="w-12 h-12 text-primary" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-foreground">Map Preview (Demo)</h4>
                  <p className="text-sm text-muted-foreground mt-3 max-w-[200px] mx-auto">Interactive markers are visible in the list on the left.</p>
                </div>
                <div className="p-4 bg-white rounded-2xl shadow-sm border text-left space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-green-600">
                    <CheckCircle2 className="w-3 h-3" />
                    UI Fully Functional
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-600">
                    <AlertCircle className="w-3 h-3" />
                    Live Data Disabled
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Initializing Map...</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
