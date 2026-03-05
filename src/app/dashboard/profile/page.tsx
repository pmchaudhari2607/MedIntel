'use client';

import { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  CreditCard,
  ChevronRight,
  LogOut,
  Camera,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import Image from 'next/image';
import { useAuth, useUser, useDoc, useFirestore, useMemoFirebase, useStorage } from '@/firebase';
import { signOut } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { doc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const profileSchema = z.object({
  fullName: z.string().min(1, "Full name is required."),
  age: z.coerce.number().min(1).max(120),
  city: z.string().min(1, "City is required."),
  bloodGroup: z.string().optional(),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const storage = useStorage();
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: '',
      age: 0,
      city: '',
      bloodGroup: '',
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        fullName: profile.fullName || '',
        age: profile.age || 0,
        city: profile.city || '',
        bloodGroup: profile.bloodGroup || '',
      });
    }
  }, [profile, form]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
      router.push('/login');
    } catch (error: any) {
      toast({
        title: "Error signing out",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !userDocRef) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `profileImages/${user.uid}.jpg`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      
      updateDocumentNonBlocking(userDocRef, {
        profileImageUrl: downloadURL,
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: "Photo Updated",
        description: "Your profile picture has been updated.",
      });
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const onUpdateProfile = (values: ProfileValues) => {
    if (!user || !userDocRef) return;
    
    setIsSaving(true);
    updateDocumentNonBlocking(userDocRef, {
      ...values,
      updatedAt: new Date().toISOString(),
    });

    toast({
      title: "Profile Updated",
      description: "Your changes have been saved successfully.",
    });
    
    // Simulate a brief delay for UI feedback
    setTimeout(() => setIsSaving(false), 800);
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const profileImage = profile?.profileImageUrl || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-8">
          <Card className="border-none shadow-md overflow-hidden text-center">
            <div className="h-24 bg-primary" />
            <CardContent className="pt-0 -mt-12 relative flex flex-col items-center">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-xl bg-accent overflow-hidden relative">
                  <Image 
                    src={profileImage} 
                    alt="Profile" 
                    width={200} 
                    height={200}
                    data-ai-hint="user portrait"
                    className="object-cover h-full w-full"
                  />
                  {isUploading && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-white" />
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-1.5 bg-primary text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 active:scale-95"
                  disabled={isUploading}
                >
                  <Camera className="w-3 h-3" />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  className="hidden" 
                  accept="image/png, image/jpeg, image/jpg"
                />
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-bold">{profile?.fullName || user?.displayName || 'User'}</h3>
                <p className="text-sm text-muted-foreground">MedIntel Member</p>
              </div>
              <div className="w-full grid grid-cols-3 gap-2 mt-6 pt-6 border-t">
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-1">Age</p>
                  <p className="font-bold">{profile?.age || '--'}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-1">Blood</p>
                  <p className="font-bold text-destructive">{profile?.bloodGroup || '--'}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-1">City</p>
                  <p className="font-bold text-primary truncate px-1">{profile?.city || '--'}</p>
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
            <Button 
              variant="ghost" 
              className="w-full justify-start h-12 rounded-xl px-4 text-destructive hover:bg-destructive/10 hover:text-destructive mt-4"
              onClick={handleSignOut}
            >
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
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onUpdateProfile)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input className="rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input defaultValue={user?.email || ''} disabled className="rounded-xl bg-muted/50" />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Age</FormLabel>
                          <FormControl>
                            <Input type="number" className="rounded-xl" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City / Location</FormLabel>
                          <FormControl>
                            <Input className="rounded-xl" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="pt-4 flex justify-end">
                    <Button type="submit" className="rounded-full px-8" disabled={isSaving || !form.formState.isDirty}>
                      {isSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                      Save Changes
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle>Health Overview</CardTitle>
              <CardDescription>Your reported conditions and medications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Existing Conditions</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {profile?.existingDiseases?.length ? profile.existingDiseases.map((d: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-accent text-primary rounded-full text-xs font-bold">{d}</span>
                  )) : <p className="text-sm text-muted-foreground italic">No conditions listed.</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Current Medications</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {profile?.currentMedications?.length ? profile.currentMedications.map((m: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-bold">{m}</span>
                  )) : <p className="text-sm text-muted-foreground italic">No medications listed.</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Allergies</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {profile?.allergies?.length ? profile.allergies.map((a: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold border border-amber-100">{a}</span>
                  )) : <p className="text-sm text-muted-foreground italic">No allergies listed.</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
