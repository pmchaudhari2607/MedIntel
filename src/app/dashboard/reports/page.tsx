"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  FileUp, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  Activity,
  Heart,
  TrendingUp,
  UserRound,
  ShieldCheck
} from 'lucide-react';
import { summarizeMedicalReport, type MedicalReportSummarizerOutput } from '@/ai/flows/medical-report-summarizer-flow';
import { cn } from '@/lib/utils';

export default function ReportsPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [analysis, setAnalysis] = useState<MedicalReportSummarizerOutput | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setAnalysis(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const result = await summarizeMedicalReport({ reportDataUri: base64 });
        setAnalysis(result);
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Report Analyzer</h1>
          <p className="text-muted-foreground">Upload your medical documents and let AI translate them for you.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-green-50 text-green-700 rounded-full border border-green-100">
          <ShieldCheck className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">Secured by MedIntel</span>
        </div>
      </div>

      {!analysis && !isUploading && (
        <Card className="border-dashed border-2 border-primary/20 bg-accent/10 rounded-3xl p-12 text-center transition-colors hover:bg-accent/20 group">
          <CardContent className="flex flex-col items-center gap-6">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileUp className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Drag and drop your report</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                Upload PDF, JPG or PNG formats of blood tests, prescriptions, or imaging reports.
              </p>
            </div>
            <div className="relative">
              <input 
                type="file" 
                className="absolute inset-0 opacity-0 cursor-pointer" 
                onChange={handleFileUpload}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              <Button size="lg" className="rounded-full px-8 pointer-events-none">
                Browse Files
              </Button>
            </div>
            <div className="flex gap-8 mt-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span>PDF Supported</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span>OCR Enabled</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span>Encrypted</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isUploading && (
        <Card className="border-none shadow-xl bg-white p-12 text-center flex flex-col items-center gap-6 animate-pulse">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-primary/10 rounded-full animate-spin border-t-primary"></div>
            <Activity className="absolute inset-0 m-auto w-10 h-10 text-primary animate-pulse" />
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-2">MedIntel AI is Analyzing...</h3>
            <p className="text-muted-foreground">Extracting medical values and parsing complex terminology.</p>
          </div>
          <div className="w-full max-w-md bg-muted h-2 rounded-full overflow-hidden">
            <div className="bg-primary h-full w-2/3 animate-[progress_2s_infinite]"></div>
          </div>
        </Card>
      )}

      {analysis && (
        <div className="space-y-8 animate-slide-up">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Summary Section */}
              <Card className="border-none shadow-md overflow-hidden">
                <div className="h-2 bg-primary"></div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Medical Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-3">Overview</h4>
                    <p className="text-sm leading-relaxed bg-accent/30 p-4 rounded-2xl">{analysis.summary}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-3">Patient Portrait</h4>
                    <p className="text-sm">{analysis.patientOverview}</p>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-muted/50 rounded-2xl">
                      <h4 className="text-xs font-bold uppercase mb-2">Detected Conditions</h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.detectedConditions.map((c, i) => (
                          <span key={i} className="px-3 py-1 bg-white border rounded-full text-xs font-medium">{c}</span>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 bg-accent/50 rounded-2xl border border-primary/10">
                      <h4 className="text-xs font-bold uppercase mb-2">Recommended Specialist</h4>
                      <p className="text-sm font-bold flex items-center gap-2">
                        <UserRound className="w-4 h-4 text-primary" />
                        {analysis.recommendedSpecialist}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Key Values */}
              <Card className="border-none shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-secondary" />
                    Key Medical Markers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.keyMedicalValues.map((item, i) => (
                      <div key={i} className="p-4 border rounded-2xl hover:border-primary/50 transition-colors group">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-bold uppercase text-muted-foreground">{item.name}</span>
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full",
                            item.status === 'Normal' ? "bg-green-100 text-green-700" : 
                            item.status === 'Attention needed' ? "bg-amber-100 text-amber-700" : 
                            "bg-red-100 text-red-700"
                          )}>
                            {item.status}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2 mb-2">
                          <span className="text-2xl font-bold">{item.value}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed italic">
                          {item.interpretation}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-8">
              {/* Risks Indicators */}
              <Card className="border-none shadow-md bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="w-5 h-5" />
                    Risk Indicators
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {analysis.riskIndicators.map((risk, i) => (
                    <div key={i} className="flex gap-3 items-start p-3 bg-red-50 rounded-xl border border-red-100">
                      <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                      <p className="text-xs font-medium text-red-800">{risk}</p>
                    </div>
                  ))}
                  {analysis.riskIndicators.length === 0 && (
                    <div className="text-center py-6 text-muted-foreground text-sm">
                      No critical risks identified.
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-none shadow-md bg-primary text-primary-foreground">
                <CardContent className="p-6 text-center space-y-4">
                  <Heart className="w-12 h-12 mx-auto opacity-50" />
                  <h3 className="font-bold">Save to Health History?</h3>
                  <p className="text-sm opacity-90">Store this analysis in your chronological timeline for future reference.</p>
                  <Button variant="secondary" className="w-full rounded-full bg-white text-primary hover:bg-white/90">
                    Save Analysis
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
          
          <div className="flex justify-center pt-8">
            <Button variant="outline" onClick={() => setAnalysis(null)} className="rounded-full border-primary/20 hover:bg-accent text-primary">
              Analyze Another Report
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}