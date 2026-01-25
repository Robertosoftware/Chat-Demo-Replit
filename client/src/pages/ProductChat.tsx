import { useParams, useLocation } from "wouter";
import { useUser } from "@/hooks/use-auth";
import { useInteractions, useCreateInteraction, useDeleteInteraction } from "@/hooks/use-interactions";
import { Layout } from "@/components/Layout";
import { useI18n } from "@/lib/i18n";
import { ProductType } from "@shared/schema";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Send, Image as ImageIcon, Loader2, ArrowLeft, Sparkles, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ValuationResponse, EnhancerResponse, SimilarResponse } from "@shared/schema";

export default function ProductChat() {
  const { type } = useParams();
  const [location, setLocation] = useLocation();
  const { data: user } = useUser();
  const { data: interactions } = useInteractions();
  const { mutate: createInteraction, isPending } = useCreateInteraction();
  const { mutate: deleteInteraction, isPending: isDeleting } = useDeleteInteraction();
  const { t } = useI18n();

  const [input, setInput] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [selectedInteractionId, setSelectedInteractionId] = useState<number | null>(null);
  const [currentInteractionId, setCurrentInteractionId] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [interactionToDelete, setInteractionToDelete] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Redirect if invalid product or no access
  useEffect(() => {
    if (!user) return;
    const allowed = user.allowedProducts as string[];
    const isValidType = Object.values(ProductType).includes(type as any);
    
    if (!isValidType || (!allowed.includes(type as string) && user.role !== 'admin')) {
      setLocation("/");
    }
  }, [type, user, setLocation]);

  const selectedInteraction = interactions?.find((item) => item.id === selectedInteractionId) || null;
  const currentInteraction = interactions?.find((item) => item.id === currentInteractionId) || null;
  const chatInteractions = selectedInteraction ? [selectedInteraction] : (currentInteraction ? [currentInteraction] : []);
  const historyInteractions = interactions || [];

  useEffect(() => {
    const query = location.split("?")[1];
    const idParam = query ? new URLSearchParams(query).get("interaction") : null;
    const parsedId = idParam ? Number(idParam) : NaN;
    const nextSelectedId = Number.isFinite(parsedId) ? parsedId : null;

    setSelectedInteractionId(nextSelectedId);
    if (nextSelectedId) {
      setCurrentInteractionId(null);
      setInput("");
      setImageDataUrl(null);
      setImageError(null);
      return;
    }

    setCurrentInteractionId(null);
    setInput("");
    setImageDataUrl(null);
    setImageError(null);
  }, [location, type]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setImageError(null);
    if (isPending) return;
    if (type === ProductType.SIMILAR && !imageDataUrl) {
      setImageError(t('image_required'));
      return;
    }
    if (!input.trim() && !imageDataUrl) return;

    if (selectedInteractionId) {
      clearSelectedInteraction();
    }

    createInteraction({
      productType: type!,
      textInput: input.trim() ? input : undefined,
      imageUrl: imageDataUrl || undefined,
    }, {
      onSuccess: (created) => {
        setInput("");
        setImageDataUrl(null);
        setImageError(null);
        setSelectedInteractionId(null);
        setCurrentInteractionId(created.id);
        // Scroll to bottom handled by effect
      }
    });
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatInteractions.length, isPending]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const maxSizeBytes = 5 * 1024 * 1024;
    if (!file.type.startsWith("image/")) {
      setImageError(t('image_invalid_type'));
      event.target.value = "";
      return;
    }
    if (file.size > maxSizeBytes) {
      setImageError(t('image_too_large'));
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(String(reader.result));
      setImageError(null);
    };
    reader.readAsDataURL(file);
  };

  const clearSelectedInteraction = () => {
    setSelectedInteractionId(null);
    setLocation(`/product/${type}`);
  };

  const handleHistoryClick = (interactionId: number, product: string) => {
    setCurrentInteractionId(null);
    setSelectedInteractionId(interactionId);
    setLocation(`/product/${product}?interaction=${interactionId}`);
  };

  const handleHistoryDelete = (interactionId: number) => {
    setInteractionToDelete(interactionId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (interactionToDelete) {
      deleteInteraction(interactionToDelete, {
        onSuccess: () => {
          if (interactionToDelete === selectedInteractionId) {
            clearSelectedInteraction();
          }
          if (interactionToDelete === currentInteractionId) {
            setCurrentInteractionId(null);
          }
          setDeleteDialogOpen(false);
          setInteractionToDelete(null);
        },
      });
    }
  };

  const getHistoryPreview = (text?: string | null) => {
    if (text?.trim()) return text;
    return t('image_only');
  };

  const getProductLabel = (product: string) => {
    switch (product) {
      case ProductType.VALUATION: return t('valuation_title');
      case ProductType.ENHANCER: return t('enhancer_title');
      case ProductType.SIMILAR: return t('similar_title');
      default: return product;
    }
  };

  const renderResponse = (data: any) => {
    if (type === ProductType.VALUATION) {
      const res = data as ValuationResponse;
      return (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
              res.category === "High" ? "bg-accent text-accent-foreground" :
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
        <div className="bg-card/30 p-4 rounded-lg border border-border/50">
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
            <div key={lot.id} className="bg-card rounded-lg border border-border p-3 shadow-sm hover:shadow-md transition-shadow">
              <div className="aspect-square bg-muted rounded-md mb-3 overflow-hidden">
                {lot.imageUrl ? (
                  <img src={lot.imageUrl} alt={lot.model} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>
                )}
              </div>
              <div className="space-y-1">
                <p className="font-bold text-sm truncate">{lot.brand} {lot.model}</p>
                <p className="text-xs text-muted-foreground">{lot.id}</p>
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

  const getPlaceholder = () => {
    if (type === ProductType.SIMILAR) return t('chat_placeholder_similar');
    return t('chat_placeholder');
  };

  return (
    <Layout>
      <div className="min-h-[calc(100vh-8rem)] lg:h-[calc(100vh-8rem)] grid grid-cols-1 lg:grid-cols-4 gap-5 sm:gap-6">
        
        {/* Main Chat Area */}
        <div className="lg:col-span-3 flex flex-col h-full bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
          <div className="p-3 sm:p-4 border-b border-border flex items-center gap-4 bg-muted/20">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")} className="shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="font-display font-semibold text-lg">{getTitle()}</h2>
              <p className="text-xs text-muted-foreground">AI-Powered Assistant</p>
            </div>
          </div>

          <ScrollArea className="flex-grow p-3 sm:p-4 md:p-6" ref={scrollRef}>
            <div className="space-y-6 max-w-3xl mx-auto">
              {chatInteractions.length === 0 && (
                <div className="text-center py-20 text-muted-foreground">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                  <p>Start a conversation to get started.</p>
                </div>
              )}

              {selectedInteraction && (
                <div className="flex items-center justify-between bg-primary/5 text-primary rounded-lg px-4 py-2 text-xs border border-primary/10">
                  <span>{t('history_viewing')}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={clearSelectedInteraction}>
                    {t('history_back')}
                  </Button>
                </div>
              )}

              {chatInteractions.map((msg) => (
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
                    <div className="bg-card text-card-foreground rounded-2xl rounded-tl-sm px-5 py-4 max-w-[90%] border border-border/50 shadow-sm">
                      {renderResponse(msg.responseData)}
                    </div>
                  </div>
                </div>
              ))}

              {isPending && (
                <div className="flex justify-start">
                  <div className="bg-card rounded-2xl rounded-tl-sm px-5 py-4 border border-border/50">
                    <div className="flex items-center gap-2 text-card-foreground/70">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Analyzing...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-3 sm:p-4 border-t border-border bg-card">
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <input
                  ref={fileInputRef}
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-12 px-4 rounded-full w-full sm:w-auto justify-center"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  {t('image_upload')}
                </Button>
                {imageDataUrl && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground w-full sm:w-auto">
                    <div className="h-10 w-10 rounded-md overflow-hidden border border-border">
                      <img src={imageDataUrl} alt={t('image_preview_alt')} className="h-full w-full object-cover" />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label={t('image_remove')}
                      onClick={() => setImageDataUrl(null)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
              {imageError && (
                <p className="text-xs text-destructive">{imageError}</p>
              )}
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-2">
                <Input
                  id="chat-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={getPlaceholder()}
                  className="pr-10 h-12 rounded-full border-border/80 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all shadow-sm"
                  disabled={isPending}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  className="h-12 w-full sm:w-12 rounded-full shrink-0 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
                  disabled={isPending || (!input.trim() && !imageDataUrl) || (type === ProductType.SIMILAR && !imageDataUrl)}
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* History */}
        <div className="flex flex-col h-full bg-card rounded-2xl shadow-sm border border-border overflow-hidden lg:col-span-1">
          <div className="p-4 border-b border-border bg-card/20">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-card-foreground/70">{t('history')}</h3>
          </div>
          <ScrollArea className="flex-grow p-4">
            <div className="space-y-3">
              {historyInteractions.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleHistoryClick(item.id, item.productType)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      handleHistoryClick(item.id, item.productType);
                    }
                  }}
                  className="p-3 rounded-lg border border-border/50 hover:border-accent/30 hover:bg-accent/10 cursor-pointer transition-all group flex gap-3"
                >
                  <div className="h-12 w-12 rounded-md bg-muted overflow-hidden shrink-0">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={t('history_image_alt')} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-muted-foreground text-[10px]">
                        {t('image_none')}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-card-foreground/50">
                      {getProductLabel(item.productType)}
                    </p>
                    <p className="text-xs text-card-foreground/50 mb-1">
                      {new Date(item.createdAt!).toLocaleString()}
                    </p>
                    <p className="text-sm font-medium line-clamp-2 group-hover:text-accent transition-colors">
                      {getHistoryPreview(item.textInput)}
                    </p>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        aria-label={t('history_delete')}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleHistoryDelete(item.id);
                        }}
                        disabled={isDeleting}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{t('history_delete')}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              ))}
              {historyInteractions.length === 0 && (
                <p className="text-sm text-card-foreground/50 text-center py-4">{t('history_empty')}</p>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('delete_conversation_title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('delete_conversation_description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
