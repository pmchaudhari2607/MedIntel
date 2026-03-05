"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  MapPin, 
  Star, 
  ChevronRight, 
  Calendar,
  Phone,
  Clock,
  Navigation as NavIcon
} from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DoctorsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const doctorImg = PlaceHolderImages.find(img => img.id === 'avatar-doctor');

  const doctors = [
    {
      name: "Dr. Sarah Jenkins",
      spec: "Cardiologist",
      rating: 4.9,
      reviews: 124,
      distance: "1.2 miles",
      clinic: "HeartCare Center",
      status: "Available Today",
      availableTime: "2:30 PM"
    },
    {
      name: "Dr. Michael Chen",
      spec: "General Physician",
      rating: 4.8,
      reviews: 89,
      distance: "0.8 miles",
      clinic: "City Wellness Clinic",
      status: "Busy",
      availableTime: "Next: Tomorrow"
    },
    {
      name: "Dr. Elena Rodriguez",
      spec: "Dermatologist",
      rating: 4.7,
      reviews: 210,
      distance: "2.5 miles",
      clinic: "SkinTech Institute",
      status: "Available",
      availableTime: "4:00 PM"
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Intelligent Doctor Finder</h1>
          <p className="text-muted-foreground">Nearby specialists recommended based on your health profile.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
            <Input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by specialization, name or clinic..." 
              className="h-12 pl-12 rounded-2xl bg-white border-muted shadow-sm"
            />
          </div>

          <div className="space-y-4">
            {doctors.map((doc, i) => (
              <Card key={i} className="border-none shadow-md overflow-hidden hover:shadow-lg transition-all group">
                <CardContent className="p-0 flex flex-col md:flex-row">
                  <div className="w-full md:w-48 bg-accent/30 relative flex items-center justify-center p-6">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg">
                      {doctorImg && (
                        <Image 
                          src={doctorImg.imageUrl} 
                          alt={doc.name} 
                          width={200} 
                          height={200} 
                          className="object-cover h-full w-full"
                          data-ai-hint={doctorImg.imageHint}
                        />
                      )}
                    </div>
                  </div>
                  <div className="flex-grow p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{doc.name}</h3>
                          <p className="text-sm font-medium text-primary">{doc.spec}</p>
                        </div>
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm font-bold text-foreground">{doc.rating}</span>
                          <span className="text-xs text-muted-foreground font-normal">({doc.reviews})</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-4">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {doc.distance} • {doc.clinic}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {doc.status} • {doc.availableTime}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-grow rounded-xl">
                        <Calendar className="w-4 h-4 mr-2" />
                        Book Appointment
                      </Button>
                      <Button variant="outline" size="icon" className="rounded-xl border-muted">
                        <NavIcon className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="icon" className="rounded-xl border-muted">
                        <Phone className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-md overflow-hidden h-[400px] lg:h-[600px] sticky top-8">
            <div className="absolute inset-0 bg-slate-200">
              {/* Mock Google Map */}
              <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 opacity-50 grayscale">
                  <Image 
                    src="https://picsum.photos/seed/map1/800/800" 
                    alt="Map Preview" 
                    fill 
                    className="object-cover" 
                    data-ai-hint="map satellite"
                  />
                </div>
                {/* Map Markers */}
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce">
                  <div className="w-8 h-8 bg-primary rounded-full border-4 border-white shadow-xl flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                </div>
                <div className="absolute bottom-1/4 right-1/4 animate-bounce" style={{animationDelay: '0.5s'}}>
                  <div className="w-8 h-8 bg-secondary rounded-full border-4 border-white shadow-xl flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                </div>
                <div className="absolute p-4 glass bottom-4 left-4 right-4 rounded-2xl">
                  <p className="text-xs font-bold uppercase mb-1">Clinic Cluster</p>
                  <p className="text-[10px] text-muted-foreground">3 specialists found in your immediate neighborhood.</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}