
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Activity, ChevronRight, ChevronLeft, User, HeartPulse, Loader2 } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const onboardingSchema = z.object({
  fullName: z.string().min(1, "Full name is required."),
  age: z.coerce.number().min(1, "Age must be at least 1.").max(120, "Please enter a valid age."),
  gender: z.string().min(1, "Please select your gender."),
  city: z.string().min(1, "City is required."),
  bloodGroup: z.string().optional(),
  existingDiseases: z.string().optional(),
  allergies: z.string().optional(),
  currentMedications: z.string().optional(),
});

type OnboardingValues = z.infer<typeof onboardingSchema>;

export default function OnboardingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const totalSteps = 2;

  const form = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      fullName: '',
      age: '' as any,
      gender: '',
      city: '',
      bloodGroup: '',
      existingDiseases: '',
      allergies: '',
      currentMedications: '',
    },
    mode: 'all'
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const nextStep = async () => {
    const fieldsToValidate = step === 1 
      ? ['fullName', 'age', 'gender', 'city'] as const
      : [] as const;
    
    const isValid = await form.trigger(fieldsToValidate);
    if (isValid) {
      setStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const onSubmit = async (values: OnboardingValues) => {
    if (!user) return;
    setIsSubmitting(true);
    
    try {
      const userProfile = {
        id: user.uid,
        email: user.email,
        fullName: values.fullName,
        age: values.age,
        gender: values.gender,
        city: values.city,
        bloodGroup: values.bloodGroup || '',
        existingDiseases: values.existingDiseases ? values.existingDiseases.split(',').map(s => s.trim()) : [],
        allergies: values.allergies ? values.allergies.split(',').map(s => s.trim()) : [],
        currentMedications: values.currentMedications ? values.currentMedications.split(',').map(s => s.trim()) : [],
        mobileNumber: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', user.uid), userProfile);
      
      toast({
        title: "Profile Completed",
        description: "Your health profile has been successfully saved.",
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        title: "Error Saving Profile",
        description: error.message,
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  const isStep1Valid = !!(
    form.watch('fullName') && 
    form.watch('age') && 
    form.watch('gender') && 
    form.watch('city')
  );

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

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

          <Card className="glass border-none shadow-2xl animate-fade-in overflow-hidden">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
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
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" className="rounded-xl" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="age"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Age</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="30" className="rounded-xl" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="gender"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Gender</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="rounded-xl">
                                    <SelectValue placeholder="Select gender" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="male">Male</SelectItem>
                                  <SelectItem value="female">Female</SelectItem>
                                  <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="bloodGroup"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Blood Group (Optional)</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="rounded-xl">
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="A+">A+</SelectItem>
                                  <SelectItem value="A-">A-</SelectItem>
                                  <SelectItem value="B+">B+</SelectItem>
                                  <SelectItem value="B-">B-</SelectItem>
                                  <SelectItem value="O+">O+</SelectItem>
                                  <SelectItem value="O-">O-</SelectItem>
                                  <SelectItem value="AB+">AB+</SelectItem>
                                  <SelectItem value="AB-">AB-</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location (City)</FormLabel>
                            <FormControl>
                              <Input placeholder="San Francisco, CA" className="rounded-xl" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end pt-4">
                        <Button 
                          type="button" 
                          onClick={nextStep} 
                          className="rounded-full px-8"
                          disabled={!isStep1Valid}
                        >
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
                      <CardDescription>This information helps our AI provide more accurate guidance. (Optional)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <FormField
                        control={form.control}
                        name="existingDiseases"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Existing Conditions / Chronic Diseases</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Diabetes, Hypertension, etc. (Separate with commas)" className="rounded-xl min-h-[80px]" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="allergies"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Allergies</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Penicillin, Peanuts, Pollen, etc. (Separate with commas)" className="rounded-xl min-h-[80px]" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="currentMedications"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Current Medications</FormLabel>
                            <FormControl>
                              <Textarea placeholder="List any medications you're currently taking... (Separate with commas)" className="rounded-xl min-h-[80px]" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-between pt-4">
                        <Button variant="ghost" type="button" onClick={prevStep} className="rounded-full">
                          <ChevronLeft className="mr-2 w-4 h-4" />
                          Back
                        </Button>
                        <Button type="submit" className="rounded-full px-8" disabled={isSubmitting}>
                          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                          Complete Setup
                          <ChevronRight className="ml-2 w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </>
                )}
              </form>
            </Form>
          </Card>
        </div>
      </main>
    </div>
  );
}
