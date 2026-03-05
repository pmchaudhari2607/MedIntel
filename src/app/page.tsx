import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Stethoscope, 
  FileText, 
  MapPin, 
  History, 
  ShieldCheck, 
  ChevronRight,
  Activity,
  UserRound,
  Heart
} from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LandingPage() {
  const heroImg = PlaceHolderImages.find(img => img.id === 'hero-dashboard');

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <header className="fixed top-0 w-full z-50 glass">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Activity className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">MedIntel</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors">Features</Link>
            <Link href="#security" className="text-sm font-medium hover:text-primary transition-colors">Security</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-sm font-medium">Log in</Button>
            </Link>
            <Link href="/login">
              <Button className="rounded-full px-6">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-20 gradient-bg">
          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-primary text-xs font-semibold mb-8 animate-fade-in">
              <Activity className="w-3 h-3" />
              <span>Next Generation AI Healthcare</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              Your AI Health <br /> <span className="text-primary">Intelligence Assistant</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in delay-200">
              Understand symptoms, analyze medical reports, and connect with doctors instantly with MedIntel's advanced AI engine.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
              <Link href="/login">
                <Button size="lg" className="rounded-full px-8 text-lg h-14 group">
                  Start Analysis
                  <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="rounded-full px-8 text-lg h-14 bg-white/50">
                  Upload Report
                </Button>
              </Link>
            </div>

            {/* Hero Visuals */}
            <div className="relative max-w-5xl mx-auto animate-float">
              <div className="rounded-2xl shadow-2xl overflow-hidden border-8 border-white">
                {heroImg && (
                  <Image 
                    src={heroImg.imageUrl} 
                    alt={heroImg.description} 
                    width={1200} 
                    height={800} 
                    className="w-full object-cover"
                    data-ai-hint={heroImg.imageHint}
                  />
                )}
              </div>
              
              {/* Floating Cards */}
              <div className="absolute -top-10 -left-10 hidden lg:block animate-float" style={{animationDelay: '1s'}}>
                <Card className="glass shadow-xl border-none">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-full">
                      <ShieldCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Analysis Complete</p>
                      <p className="text-sm font-bold">Health Score: 92/100</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="absolute -bottom-10 -right-10 hidden lg:block animate-float" style={{animationDelay: '2s'}}>
                <Card className="glass shadow-xl border-none">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <UserRound className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Recommendation</p>
                      <p className="text-sm font-bold">Dr. Sarah Jenkins</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Section */}
        <section id="features" className="py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Precision Intelligence for Your Health</h2>
              <p className="text-muted-foreground">Four specialized tools built to give you total clarity on your wellbeing.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: <Stethoscope className="w-6 h-6 text-primary" />,
                  title: "AI Symptom Checker",
                  desc: "Describe symptoms in natural language and receive guided health insights."
                },
                {
                  icon: <FileText className="w-6 h-6 text-secondary" />,
                  title: "Report Analyzer",
                  desc: "Upload lab results or scans. AI translates complex medical jargon into plain English."
                },
                {
                  icon: <MapPin className="w-6 h-6 text-primary" />,
                  title: "Doctor Finder",
                  desc: "Get matched with the right specialist based on your unique health profile."
                },
                {
                  icon: <History className="w-6 h-6 text-secondary" />,
                  title: "Health Timeline",
                  desc: "Visualize your entire medical history in one secure, interactive chronological view."
                }
              ].map((item, idx) => (
                <Card key={idx} className="border-none shadow-sm hover:shadow-md transition-all hover:-translate-y-1 p-6">
                  <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-6">
                    {item.icon}
                  </div>
                  <h3 className="text-lg font-bold mb-3">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section id="security" className="py-24 bg-accent/30">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="lg:w-1/2">
                <h2 className="text-3xl md:text-4xl font-bold mb-6">Your Privacy is Our Priority</h2>
                <p className="text-lg text-muted-foreground mb-8">
                  We use industry-leading encryption and private AI models to ensure your medical data remains yours alone.
                </p>
                <div className="space-y-4">
                  {[
                    "End-to-end encrypted medical records",
                    "Private, secure AI data processing",
                    "GDPR & HIPAA compliant standards",
                    "You own 100% of your data"
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="bg-primary/10 p-1 rounded-full">
                        <ShieldCheck className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-medium">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:w-1/2 flex justify-center">
                <div className="relative">
                  <div className="w-64 h-64 md:w-80 md:h-80 bg-primary/20 rounded-full blur-3xl absolute -z-10 animate-pulse"></div>
                  <ShieldCheck className="w-48 h-48 md:w-64 md:h-64 text-primary opacity-20" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24">
          <div className="container mx-auto px-4">
            <Card className="bg-primary text-primary-foreground rounded-3xl overflow-hidden border-none shadow-2xl">
              <CardContent className="p-12 md:p-20 text-center">
                <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to take control of your health?</h2>
                <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto mb-10">
                  Join thousands of users who trust MedIntel for their medical intelligence.
                </p>
                <Link href="/login">
                  <Button size="lg" variant="secondary" className="rounded-full px-10 text-lg h-14 hover:scale-105 transition-transform bg-white text-primary hover:bg-white/90">
                    Get Started Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
              <Activity className="text-white w-4 h-4" />
            </div>
            <span className="text-lg font-bold">MedIntel</span>
          </div>
          <div className="flex items-center gap-8 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-primary transition-colors">Support</Link>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2025 MedIntel AI. For informational purposes only.
          </p>
        </div>
      </footer>
    </div>
  );
}