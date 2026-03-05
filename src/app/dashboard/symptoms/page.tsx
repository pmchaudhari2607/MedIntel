"use client";

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Send, 
  Stethoscope, 
  Bot, 
  User, 
  ShieldAlert,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { checkSymptoms, type SymptomCheckerOutput } from '@/ai/flows/symptom-checker-flow';

type Message = {
  role: 'user' | 'assistant';
  content: string;
  analysis?: SymptomCheckerOutput;
};

export default function SymptomsPage() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: "Hello! I'm MedIntel AI. Describe how you're feeling, and I'll help you understand possible conditions and recommend the right specialist." 
    }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const result = await checkSymptoms({ symptoms: userMessage });
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Based on your description, here is an analysis:`,
        analysis: result
      }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error analyzing your symptoms. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-14rem)] flex flex-col space-y-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">AI Symptom Checker</h1>
          <p className="text-sm text-muted-foreground">Chat with MedIntel AI to understand your symptoms.</p>
        </div>
        <div className="p-2 bg-amber-50 rounded-lg flex items-center gap-2 text-amber-600 border border-amber-100">
          <ShieldAlert className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Informational Only</span>
        </div>
      </div>

      <Card className="flex-grow glass border-none shadow-xl overflow-hidden flex flex-col">
        <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'assistant' && (
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-md">
                  <Bot className="w-6 h-6 text-white" />
                </div>
              )}
              <div className={`max-w-[85%] space-y-4`}>
                <div className={`p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-primary text-white rounded-tr-none' 
                    : 'bg-white shadow-sm border rounded-tl-none text-foreground'
                }`}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                </div>

                {msg.analysis && (
                  <div className="space-y-4 animate-slide-up">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-white border rounded-2xl p-4 shadow-sm">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Possible Conditions</h4>
                        <ul className="space-y-2">
                          {msg.analysis.possibleConditions.map((cond, j) => (
                            <li key={j} className="text-sm flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                              {cond}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-white border rounded-2xl p-4 shadow-sm">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Precautions</h4>
                        <ul className="space-y-2">
                          {msg.analysis.precautions.map((prec, j) => (
                            <li key={j} className="text-sm flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
                              {prec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="bg-accent/50 rounded-2xl p-4 border border-primary/10">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Recommended Specialist</h4>
                      <p className="text-sm font-bold">{msg.analysis.recommendedSpecialist}</p>
                    </div>
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                      <p className="text-[10px] text-amber-800 leading-tight">
                        {msg.analysis.disclaimer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0 shadow-sm">
                  <User className="w-6 h-6 text-primary" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div className="bg-white border rounded-2xl p-4 shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm italic text-muted-foreground">MedIntel is analyzing your symptoms...</span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t bg-white/50 flex gap-4">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your symptoms (e.g. 'I have a dry cough and fatigue for 3 days')" 
            className="rounded-xl h-12 bg-white/80 border-white/20"
            disabled={isLoading}
          />
          <Button type="submit" size="icon" className="h-12 w-12 rounded-xl shrink-0" disabled={isLoading || !input.trim()}>
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </Card>
    </div>
  );
}