"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  CreditCard,
  ChevronRight,
  LogOut,
  Camera
} from 'lucide-react';
import Image from 'next/image';

export default function ProfilePage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-8">
          <Card className="border-none shadow-md overflow-hidden text-center">
            <div className="h-24 bg-primary" />
            <CardContent className="pt-0 -mt-12 relative flex flex-col items-center">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-xl bg-accent overflow-hidden">
                  <Image 
                    src="https://picsum.photos/seed/user1/200/200" 
                    alt="Profile" 
                    width={200} 
                    height={200}
                    data-ai-hint="user portrait"
                  />
                </div>
                <button className="absolute bottom-0 right-0 p-1.5 bg-primary text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-3 h-3" />
                </button>
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-bold">John Doe</h3>
                <p className="text-sm text-muted-foreground">Premium Health Member</p>
              </div>
              <div className="w-full grid grid-cols-3 gap-2 mt-6 pt-6 border-t">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Age</p>
                  <p className="font-bold">32</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Blood</p>
                  <p className="font-bold text-destructive">O+</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Score</p>
                  <p className="font-bold text-primary">85</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {[
              { icon: <Settings />, label: "Settings" },
              { icon: <Bell />, label: "Notifications" },
              { icon: <Shield />, label: "Privacy & Security" },
              { icon: <CreditCard />, label: "Subscription" },
            ].map((item, i) => (
              <Button key={i} variant="ghost" className="w-full justify-between h-12 rounded-xl px-4 hover:bg-accent hover:text-primary">
                <div className="flex items-center gap-3">
                  <div className="text-muted-foreground">{item.icon}</div>
                  <span className="font-medium">{item.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </Button>
            ))}
            <Button variant="ghost" className="w-full justify-start h-12 rounded-xl px-4 text-destructive hover:bg-destructive/10 hover:text-destructive mt-4">
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Manage your primary account details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>First Name</Label>
                  <Input defaultValue="John" className="rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label>Last Name</Label>
                  <Input defaultValue="Doe" className="rounded-xl" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input defaultValue="john.doe@example.com" disabled className="rounded-xl bg-muted/50" />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input defaultValue="+1 (555) 000-0000" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>City / Location</Label>
                <Input defaultValue="San Francisco, CA" className="rounded-xl" />
              </div>
              <div className="pt-4 flex justify-end">
                <Button className="rounded-full px-8">Save Changes</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Configure your account protection.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl border bg-muted/20">
                <div>
                  <h4 className="font-bold text-sm">Two-Factor Authentication</h4>
                  <p className="text-xs text-muted-foreground">Secure your account with a secondary code.</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-full">Enable</Button>
              </div>
              <div className="flex items-center justify-between p-4 rounded-2xl border bg-muted/20">
                <div>
                  <h4 className="font-bold text-sm">Face ID / Biometrics</h4>
                  <p className="text-xs text-muted-foreground">Use your device's biometric login.</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-full">Manage</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}