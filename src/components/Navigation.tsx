"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Stethoscope, 
  FileText, 
  UserRound, 
  Activity,
  LogOut,
  CalendarDays,
  MapPin,
  User,
  Settings,
  ChevronUp
} from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth, useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { doc } from 'firebase/firestore';
import { Separator } from '@/components/ui/separator';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);

  const navItems = [
    { name: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, href: '/dashboard' },
    { name: 'Symptoms', icon: <Stethoscope className="w-5 h-5" />, href: '/dashboard/symptoms' },
    { name: 'Reports', icon: <FileText className="w-5 h-5" />, href: '/dashboard/reports' },
    { name: 'Doctors', icon: <MapPin className="w-5 h-5" />, href: '/dashboard/doctors' },
    { name: 'Timeline', icon: <CalendarDays className="w-5 h-5" />, href: '/dashboard/timeline' },
  ];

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

  const profileImage = profile?.profileImageUrl || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;

  const UserProfileContent = () => (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full overflow-hidden border">
          <Image 
            src={profileImage} 
            alt="Profile" 
            width={48} 
            height={48} 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold truncate">{profile?.fullName || user?.displayName || 'MedIntel User'}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
      </div>
      
      <Separator />
      
      <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
        <div>
          <p className="text-muted-foreground uppercase font-bold tracking-widest text-[10px]">Age</p>
          <p className="font-medium">{profile?.age || '--'}</p>
        </div>
        <div>
          <p className="text-muted-foreground uppercase font-bold tracking-widest text-[10px]">Gender</p>
          <p className="font-medium capitalize">{profile?.gender || '--'}</p>
        </div>
        <div>
          <p className="text-muted-foreground uppercase font-bold tracking-widest text-[10px]">Blood Group</p>
          <p className="font-medium text-destructive">{profile?.bloodGroup || '--'}</p>
        </div>
        <div>
          <p className="text-muted-foreground uppercase font-bold tracking-widest text-[10px]">Location</p>
          <p className="font-medium truncate">{profile?.city || '--'}</p>
        </div>
      </div>

      <Separator />

      <div className="space-y-1">
        <Link href="/dashboard/profile">
          <Button variant="ghost" className="w-full justify-start h-9 rounded-lg text-sm px-2">
            <Settings className="w-4 h-4 mr-2" />
            Account Settings
          </Button>
        </Link>
        <Button 
          variant="ghost" 
          className="w-full justify-start h-9 rounded-lg text-sm px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleSignOut}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 fixed left-0 top-0 h-full glass border-r z-40">
        <div className="p-6 flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Activity className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">MedIntel</span>
        </div>
        
        <nav className="flex-grow p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <Button 
                  variant={isActive ? "secondary" : "ghost"} 
                  className={cn(
                    "w-full justify-start gap-3 rounded-xl h-11 transition-all",
                    isActive ? "bg-primary text-white hover:bg-primary/90 shadow-md" : "hover:bg-accent"
                  )}
                >
                  {item.icon}
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" className="w-full h-auto p-2 rounded-xl justify-between hover:bg-accent">
                <div className="flex items-center gap-3 text-left overflow-hidden">
                  <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border">
                    <Image 
                      src={profileImage} 
                      alt="Profile" 
                      width={32} 
                      height={32} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate">{profile?.fullName?.split(' ')[0] || 'Profile'}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
                  </div>
                </div>
                <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
              </Button>
            </PopoverTrigger>
            <PopoverContent side="right" align="end" className="w-72 p-4 rounded-2xl shadow-xl ml-2">
              <UserProfileContent />
            </PopoverContent>
          </Popover>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-2 flex justify-around items-center z-50 safe-area-bottom">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href} className="flex flex-col items-center p-2">
              <div className={cn(
                "p-2 rounded-xl transition-all",
                isActive ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
              )}>
                {item.icon}
              </div>
              <span className={cn("text-[10px] mt-1 font-medium", isActive ? "text-primary" : "text-muted-foreground")}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Top Mobile Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 glass h-16 flex items-center px-4 justify-between z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Activity className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">MedIntel</span>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full overflow-hidden border">
              <Image 
                src={profileImage} 
                alt="Profile" 
                width={40} 
                height={40} 
                className="w-full h-full object-cover"
              />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="bottom" align="end" className="w-72 p-4 rounded-2xl shadow-xl mt-2">
            <UserProfileContent />
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
}
