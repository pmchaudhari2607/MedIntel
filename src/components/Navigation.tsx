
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
  MapPin
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();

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

        <div className="p-4 mt-auto">
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive rounded-xl"
            onClick={handleSignOut}
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </Button>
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
        <Link href="/dashboard/profile">
          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
            <UserRound className="w-5 h-5 text-primary" />
          </div>
        </Link>
      </div>
    </>
  );
}
