
"use client";

import Link from 'next/link';
import { 
  Stethoscope, 
  FileUp, 
  MapPin, 
  History, 
  ChevronRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const firstName = profile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'User';

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Good morning, {firstName}</h1>
          <p className="text-muted-foreground">Here's an overview of your health status today.</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/reports">
            <Button className="rounded-full">
              <FileUp className="w-4 h-4 mr-2" />
              Quick Upload
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Health Score Widget */}
        <Card className="md:col-span-1 border-none shadow-md overflow-hidden bg-primary text-primary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl opacity-90">Health Intel Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-6">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  fill="transparent"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="8"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={364.4}
                  strokeDashoffset={364.4 * (1 - 0.85)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">85</span>
                <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">Excellent</span>
              </div>
            </div>
            <p className="text-sm mt-6 text-center opacity-90 leading-relaxed px-4">
              Your overall health markers are looking great. Keep up the consistent activity levels!
            </p>
          </CardContent>
        </Card>

        {/* Recent AI Analysis */}
        <Card className="md:col-span-2 border-none shadow-md bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Recent AI Analysis
            </CardTitle>
            <CardDescription>Insights from your last report upload</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-accent/30 border border-primary/10">
              <div className="p-2 bg-white rounded-full">
                <AlertCircle className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h4 className="font-bold text-sm">Cholesterol Attention Needed</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Your LDL levels are slightly above normal. Consider reducing saturated fat intake and increasing weekly cardio.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-green-50 border border-green-100">
              <div className="p-2 bg-white rounded-full">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h4 className="font-bold text-sm">Blood Glucose Normal</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Glucose levels are stable at 90 mg/dL. Your insulin sensitivity markers are within optimal ranges.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: <Stethoscope />, title: "Check Symptoms", href: "/dashboard/symptoms", color: "bg-primary" },
          { icon: <FileUp />, title: "Analyze Report", href: "/dashboard/reports", color: "bg-secondary" },
          { icon: <MapPin />, title: "Find Doctors", href: "/dashboard/doctors", color: "bg-primary" },
          { icon: <History />, title: "View History", href: "/dashboard/timeline", color: "bg-secondary" },
        ].map((action, i) => (
          <Link key={i} href={action.href}>
            <Card className="border-none shadow-sm hover:shadow-md transition-all group overflow-hidden h-full">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl text-white ${action.color} shadow-sm group-hover:scale-110 transition-transform`}>
                    {action.icon}
                  </div>
                  <span className="font-bold">{action.title}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Reports</CardTitle>
              <CardDescription>Track your medical documents</CardDescription>
            </div>
            <Button variant="ghost" className="text-primary font-bold">View All</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {[
                { name: "Blood Panel Results", date: "May 12, 2025", type: "Lab Report", status: "Analyzed" },
                { name: "Annual Physical Exam", date: "April 28, 2025", type: "Summary", status: "Analyzed" },
                { name: "Chest X-Ray Scan", date: "March 15, 2025", type: "Imaging", status: "Analyzed" },
              ].map((report, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl hover:bg-muted transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-accent rounded-lg">
                      <FileUp className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold group-hover:text-primary transition-colors">{report.name}</h4>
                      <p className="text-xs text-muted-foreground">{report.date} • {report.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full">{report.status}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle>Next Consultations</CardTitle>
            <CardDescription>Upcoming appointments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-4">
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-accent text-primary w-16 h-16 shrink-0">
                <span className="text-xs font-bold uppercase">Jun</span>
                <span className="text-xl font-bold">14</span>
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm">Dr. Sarah Jenkins</h4>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" /> 10:30 AM
                </p>
                <p className="text-xs font-medium text-primary">Cardiology Follow-up</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-muted text-muted-foreground w-16 h-16 shrink-0">
                <span className="text-xs font-bold uppercase">Jul</span>
                <span className="text-xl font-bold">02</span>
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm">Dr. Michael Chen</h4>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" /> 03:00 PM
                </p>
                <p className="text-xs font-medium text-primary">Nutrition & Diet</p>
              </div>
            </div>
            <Button className="w-full rounded-full variant-outline bg-accent/20 text-primary hover:bg-accent/40 border-none h-11">
              Manage Calendar
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
