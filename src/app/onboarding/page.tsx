"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Activity, ChevronRight, ChevronLeft, User, HeartPulse } from 'lucide-react';

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const totalSteps = 2;

  const nextStep = () => setStep(prev => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="min-h-screen gradient-bg flex flex-col">
      <header className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Activity className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">MedIntel</span>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <div className="mb-8 flex flex-col items-center">
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                1
              </div>
              <div className={`h-1 w-12 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`}></div>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                2
              </div>
            </div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              Step {step} of {totalSteps}: {step === 1 ? 'Personal Info' : 'Health History'}
            </p>
          </div>

          <Card className="glass border-none shadow-2xl animate-fade-in">
            {step === 1 ? (
              <>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    Basic Information
                  </CardTitle>
                  <CardDescription>Tell us a bit about yourself to personalize your health experience.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input placeholder="John Doe" className="rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label>Age</Label>
                      <Input type="number" placeholder="30" className="rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label>Gender</Label>
                      <Select>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Blood Group (Optional)</Label>
                      <Select>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="a+">A+</SelectItem>
                          <SelectItem value="a-">A-</SelectItem>
                          <SelectItem value="b+">B+</SelectItem>
                          <SelectItem value="b-">B-</SelectItem>
                          <SelectItem value="o+">O+</SelectItem>
                          <SelectItem value="o-">O-</SelectItem>
                          <SelectItem value="ab+">AB+</SelectItem>
                          <SelectItem value="ab-">AB-</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Location (City)</Label>
                    <Input placeholder="San Francisco, CA" className="rounded-xl" />
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button onClick={nextStep} className="rounded-full px-8">
                      Continue
                      <ChevronRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </>
            ) : (
              <>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HeartPulse className="w-5 h-5 text-primary" />
                    Health History
                  </CardTitle>
                  <CardDescription>This information helps our AI provide more accurate guidance.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Existing Conditions / Chronic Diseases</Label>
                    <Textarea placeholder="Diabetes, Hypertension, etc." className="rounded-xl min-h-[80px]" />
                  </div>
                  <div className="space-y-2">
                    <Label>Allergies</Label>
                    <Textarea placeholder="Penicillin, Peanuts, Pollen, etc." className="rounded-xl min-h-[80px]" />
                  </div>
                  <div className="space-y-2">
                    <Label>Current Medications</Label>
                    <Textarea placeholder="List any medications you're currently taking..." className="rounded-xl min-h-[80px]" />
                  </div>
                  <div className="flex justify-between pt-4">
                    <Button variant="ghost" onClick={prevStep} className="rounded-full">
                      <ChevronLeft className="mr-2 w-4 h-4" />
                      Back
                    </Button>
                    <Link href="/dashboard">
                      <Button className="rounded-full px-8">
                        Complete Setup
                        <ChevronRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}