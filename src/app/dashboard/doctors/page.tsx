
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
  AlertCircle,
  KeyRound,
  PlayCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const INDIA_CENTER = { lat: 20.5937, lng: 78.9629 };
const MUMBAI_CENTER = { lat: 19.0760, lng: 72.8777 };

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const libraries: ("places")[] = ["places"];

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
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const isInvalidKey = !apiKey || apiKey === 'YOUR_VALID_GOOGLE_MAPS_API_KEY_HERE';

  const [isDemoMode, setIsDemoMode] = useState(false);
  
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: isDemoMode ? '' : (apiKey || ''),
    libraries
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [center, setCenter] = useState(MUMBAI_CENTER);
  const [zoom, setZoom] = useState(12);
  const [searchTerm, setSearchTerm] = useState('');
  const [places, setPlaces] = useState<any[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<any | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Initialize data based on mode
  useEffect(() => {
    if (isDemoMode) {
      setPlaces(MOCK_HOSPITALS);
      setCenter(MUMBAI_CENTER);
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
    if (!isDemoMode && center !== INDIA_CENTER) {
      searchNearbyHospitals(mapInstance, center);
    }
  }, [center, searchNearbyHospitals, isDemoMode]);

  const handleCardClick = (place: any) => {
    if (!map) return;
    
    const lat = typeof place.geometry.location.lat === 'function' ? place.geometry.location.lat() : place.geometry.location.lat_val;
    const lng = typeof place.geometry.location.lng === 'function' ? place.geometry.location.lng() : place.geometry.location.lng_val;
    
    map.panTo({ lat, lng });
    map.setZoom(15);
    setSelectedPlace(place);
  };

  const getDirections = (place: any) => {
    const lat = typeof place.geometry.location.lat === 'function' ? place.geometry.location.lat() : place.geometry.location.lat_val;
    const lng = typeof place.geometry.location.lng === 'function' ? place.geometry.location.lng() : place.geometry.location.lng_val;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  // Error/Empty State View
  if (isInvalidKey && !isDemoMode) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-fade-in px-4">
        <div className="p-8 bg-amber-50 rounded-3xl border border-amber-200 max-w-lg shadow-sm">
          <KeyRound className="w-16 h-16 text-amber-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-amber-900">API Key Configuration Required</h2>
          <p className="text-amber-800 mt-4 text-sm leading-relaxed">
            The Google Maps API key is missing or invalid. To use the live map, please update your <strong>.env</strong> file.
          </p>
          
          <div className="flex flex-col gap-3 mt-8">
            <Button 
              className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white h-12"
              onClick={() => window.location.reload()}
            >
              I've updated the key, reload page
            </Button>
            <Button 
              variant="outline"
              className="w-full rounded-xl border-amber-200 text-amber-700 bg-white hover:bg-amber-50 h-12"
              onClick={() => setIsDemoMode(true)}
            >
              <PlayCircle className="w-4 h-4 mr-2" />
              Launch Demo Mode (No Key Needed)
            </Button>
          </div>

          <div className="bg-white/60 p-4 rounded-2xl mt-6 text-left border text-[10px] font-mono break-all opacity-70">
            NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza...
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
            Intelligent Doctor Finder 
            {isDemoMode && <span className="ml-3 text-sm bg-primary/20 text-primary px-3 py-1 rounded-full uppercase tracking-widest font-bold">Demo Mode</span>}
          </h1>
          <p className="text-muted-foreground">
            {isDemoMode ? "Simulating hospital discovery in Mumbai." : "Real-time hospital and clinic tracking across India."}
          </p>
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
              disabled={isDemoMode}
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
                {!isDemoMode && (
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
                )}

                {places.map((place, i) => {
                  const lat = typeof place.geometry.location.lat === 'function' ? place.geometry.location.lat() : place.geometry.location.lat_val;
                  const lng = typeof place.geometry.location.lng === 'function' ? place.geometry.location.lng() : place.geometry.location.lng_val;
                  
                  return (
                    <Marker
                      key={place.place_id || i}
                      position={{ lat, lng }}
                      onClick={() => setSelectedPlace(place)}
                      title={place.name}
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
            ) : isDemoMode ? (
              <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center p-8 text-center gap-4">
                <div className="p-4 bg-white rounded-2xl shadow-sm border">
                  <Hospital className="w-12 h-12 text-primary mx-auto mb-2" />
                  <p className="font-bold text-sm">Interactive Map Mock</p>
                  <p className="text-[10px] text-muted-foreground">In Demo Mode, markers are simulated for visualization.</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => window.location.reload()}>
                  Use Real Map (requires API Key)
                </Button>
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
