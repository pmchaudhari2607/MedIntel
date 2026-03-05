"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  CalendarDays, 
  ChevronRight, 
  FileText, 
  Stethoscope, 
  Activity,
  Microscope,
  FileBadge,
  TrendingUp,
  Download
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TimelinePage() {
  const events = [
    {
      id: 1,
      date: "May 12, 2025",
      title: "Blood Panel Analysis",
      desc: "Complete metabolic panel and lipid profile. Results analyzed by MedIntel AI.",
      type: "lab",
      tags: ["Lab Results", "AI Analysis"],
      status: "Analyzed"
    },
    {
      id: 2,
      date: "Apr 28, 2025",
      title: "Annual Health Screening",
      desc: "Routine physical examination with Dr. Jenkins. Vitals stable.",
      type: "visit",
      tags: ["Checkup", "Vitals"],
      status: "Completed"
    },
    {
      id: 3,
      date: "Mar 15, 2025",
      title: "Chest X-Ray Imaging",
      desc: "Diagnostic imaging performed for mild recurring cough.",
      type: "scan",
      tags: ["Radiology", "Diagnostic"],
      status: "Cleared"
    },
    {
      id: 4,
      date: "Feb 02, 2025",
      title: "Flu Vaccination",
      desc: "Annual flu shot administered at City Wellness Clinic.",
      type: "vaccine",
      tags: ["Prevention"],
      status: "Recorded"
    }
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'lab': return <Microscope className="w-5 h-5" />;
      case 'visit': return <Stethoscope className="w-5 h-5" />;
      case 'scan': return <Activity className="w-5 h-5" />;
      case 'vaccine': return <FileBadge className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'lab': return "bg-primary text-white";
      case 'visit': return "bg-secondary text-white";
      case 'scan': return "bg-amber-500 text-white";
      case 'vaccine': return "bg-green-500 text-white";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Health Timeline</h1>
          <p className="text-muted-foreground">Your complete medical history, organized chronologically.</p>
        </div>
        <Button variant="outline" className="rounded-full">
          <Download className="w-4 h-4 mr-2" />
          Export All Records
        </Button>
      </div>

      <div className="relative pl-8 md:pl-0">
        {/* Timeline Axis */}
        <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-muted-foreground/10 md:-translate-x-1/2 hidden md:block" />
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-muted-foreground/10 md:hidden" />

        <div className="space-y-12">
          {events.map((event, i) => (
            <div key={event.id} className={cn(
              "relative flex flex-col md:flex-row gap-8 items-start",
              i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
            )}>
              {/* Timeline Marker */}
              <div className="absolute left-4 md:left-1/2 top-0 w-4 h-4 rounded-full bg-white border-4 border-primary shadow-sm md:-translate-x-1/2 z-10" />

              {/* Date Label (Desktop Only) */}
              <div className={cn(
                "hidden md:block w-full text-right py-2",
                i % 2 === 0 ? "text-right" : "text-left"
              )}>
                <span className="text-sm font-bold text-muted-foreground">{event.date}</span>
              </div>

              {/* Event Card */}
              <Card className="w-full border-none shadow-md hover:shadow-lg transition-all overflow-hidden group">
                <div className={cn("h-1.5", getColor(event.type).split(' ')[0])} />
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start mb-2">
                    <div className={cn("p-2 rounded-xl shadow-sm", getColor(event.type))}>
                      {getIcon(event.type)}
                    </div>
                    <div className="md:hidden">
                      <span className="text-xs font-bold text-muted-foreground">{event.date}</span>
                    </div>
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors">{event.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {event.desc}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {event.tags.map((tag, j) => (
                      <span key={j} className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-accent text-primary rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="pt-4 border-t flex items-center justify-between">
                    <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {event.status}
                    </span>
                    <Button variant="ghost" size="sm" className="h-8 text-primary font-bold gap-1 rounded-lg">
                      View Details
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Placeholder for the other side on desktop */}
              <div className="hidden md:block w-full" />
            </div>
          ))}
        </div>
      </div>
      
      <div className="text-center py-12">
        <p className="text-sm text-muted-foreground mb-4">You've reached the beginning of your MedIntel history.</p>
        <Button variant="ghost" className="text-primary rounded-full h-11">Load Archived Records</Button>
      </div>
    </div>
  );
}