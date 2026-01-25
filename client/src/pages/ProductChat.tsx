import { useParams, useLocation } from "wouter";
import { useUser } from "@/hooks/use-auth";
import { useInteractions, useCreateInteraction } from "@/hooks/use-interactions";
import { Layout } from "@/components/Layout";
import { useI18n } from "@/lib/i18n";
import { ProductType } from "@shared/schema";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Send, Image as ImageIcon, Loader2, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ValuationResponse, EnhancerResponse, SimilarResponse } from "@shared/schema";

export default function ProductChat() {
  const { type } = useParams();
  const [location, setLocation] = useLocation();
  const { data: user } = useUser();
  const { data: interactions } = useInteractions();
  const { mutate: createInteraction, isPending } = useCreateInteraction();
  const { t } = useI18n();

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const productType = type as keyof typeof ProductType;
  
  // Redirect if invalid product or no access
  useEffect(() => {
    if (!user) return;
    const allowed = user.allowedProducts as string[];
    const isValidType = Object.values(ProductType).includes(type as any);
    
    if (!isValidType || (!allowed.includes(type as string) && user.role !== 'admin')) {
      setLocation("/");
    }
  }, [type, user, setLocation]);

  const filteredInteractions = interactions?.filter(i => i.productType === type) || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    createInteraction({
      productType: type!,
      textInput: input,
      imageUrl: input.startsWith('http') ? input : undefined, // Simple heuristic for demo
    }, {
      onSuccess: () => {
        setInput("");
        // Scroll to bottom handled by effect
      }
    });
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filteredInteractions.length, isPending]);

  const renderResponse = (data: any) => {
    if (type === ProductType.VALUATION) {
      const res = data as ValuationResponse;
      return (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
              res.category === "High" ? "bg-green-100 text-green-700" :
              res.category === "Middle" ? "bg-yellow-100 text-yellow-700" :
              "bg-gray-100 text-gray-700"
            )}>
              {res.category} Value
            </span>
            {res.estimatedValue && <span className="font-semibold text-foreground">{res.estimatedValue}</span>}
          </div>
          <p className="text-sm text-foreground/80 leading-relaxed">{res.reasoning}</p>
        </div>
      );
    }
    
    if (type === ProductType.ENHANCER) {
      const res = data as EnhancerResponse;
      return (
        <div className="bg-muted/30 p-4 rounded-lg border border-border/50">
          <p className="font-serif italic text-foreground/90 leading-relaxed">
            "{res.description}"
          </p>
        </div>
      );
    }

    if (type === ProductType.SIMILAR) {
      const res = data as SimilarResponse;
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
          {res.lots.map((lot) => (
            <div key={lot.id} className="bg-white rounded-lg border border-border p-3 shadow-sm hover:shadow-md transition-shadow">
              <div className="aspect-square bg-muted rounded-md mb-3 overflow-hidden">
                {lot.imageUrl ? (
                  <img src={lot.imageUrl} alt={lot.model} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>
                )}
              </div>
              <div className="space-y-1">
                <p className="font-bold text-sm truncate">{lot.brand} {lot.model}</p>
                <p className="text-xs text-muted-foreground">{lot.platform}</p>
                <p className="text-xs text-muted-foreground line-clamp-2">{lot.usage}</p>
              </div>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const getTitle = () => {
    switch (type) {
      case ProductType.VALUATION: return t('valuation_title');
      case ProductType.ENHANCER: return t('enhancer_title');
      case ProductType.SIMILAR: return t('similar_title');
      default: return "";
    }
  };

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Main Chat Area */}
        <div className="lg:col-span-3 flex flex-col h-full bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
          <div className="p-4 border-b border-border flex items-center gap-4 bg-muted/20">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")} className="shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="font-display font-semibold text-lg">{getTitle()}</h2>
              <p className="text-xs text-muted-foreground">AI-Powered Assistant</p>
            </div>
          </div>

          <ScrollArea className="flex-grow p-4 md:p-6" ref={scrollRef}>
            <div className="space-y-6 max-w-3xl mx-auto">
              {filteredInteractions.length === 0 && (
                <div className="text-center py-20 text-muted-foreground">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                  <p>Start a conversation to get started.</p>
                </div>
              )}

              {filteredInteractions.map((msg) => (
                <div key={msg.id} className="space-y-6">
                  {/* User Message */}
                  <div className="flex justify-end">
                    <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-5 py-3 max-w-[85%] shadow-md">
                      {msg.imageUrl && (
                        <div className="mb-2 rounded-lg overflow-hidden bg-white/10">
                          <img src={msg.imageUrl} alt="Uploaded content" className="max-h-48 object-cover" />
                        </div>
                      )}
                      <p>{msg.textInput}</p>
                    </div>
                  </div>

                  {/* AI Response */}
                  <div className="flex justify-start">
                    <div className="bg-muted/50 text-foreground rounded-2xl rounded-tl-sm px-5 py-4 max-w-[90%] border border-border/50 shadow-sm">
                      {renderResponse(msg.responseData)}
                    </div>
                  </div>
                </div>
              ))}

              {isPending && (
                <div className="flex justify-start">
                  <div className="bg-muted/50 rounded-2xl rounded-tl-sm px-5 py-4 border border-border/50">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Analyzing...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-border bg-white">
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative flex items-center gap-2">
              <div className="relative flex-grow">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('chat_placeholder')}
                  className="pr-10 h-12 rounded-full border-border/80 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all shadow-sm"
                  disabled={isPending}
                />
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  className="absolute right-1 top-1 h-10 w-10 text-muted-foreground hover:text-primary rounded-full"
                >
                  <ImageIcon className="w-5 h-5" />
                </Button>
              </div>
              <Button 
                type="submit" 
                size="icon" 
                className="h-12 w-12 rounded-full shrink-0 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
                disabled={isPending || !input.trim()}
              >
                <Send className="w-5 h-5" />
              </Button>
            </form>
          </div>
        </div>

        {/* History Sidebar (Desktop only) */}
        <div className="hidden lg:flex flex-col h-full bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
          <div className="p-4 border-b border-border bg-muted/20">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">{t('history')}</h3>
          </div>
          <ScrollArea className="flex-grow p-4">
            <div className="space-y-3">
              {filteredInteractions.slice().reverse().map((item) => (
                <div key={item.id} className="p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-primary/5 cursor-pointer transition-all group">
                  <p className="text-xs text-muted-foreground mb-1">
                    {new Date(item.createdAt!).toLocaleDateString()}
                  </p>
                  <p className="text-sm font-medium line-clamp-2 group-hover:text-primary transition-colors">
                    {item.textInput || "Image Analysis"}
                  </p>
                </div>
              ))}
              {filteredInteractions.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No history yet.</p>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </Layout>
  );
}
