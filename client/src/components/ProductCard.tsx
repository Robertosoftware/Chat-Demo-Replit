import { Card } from "@/components/ui/card";
import { LucideIcon, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
}

export function ProductCard({ title, description, icon: Icon, onClick, disabled }: ProductCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group relative text-left w-full h-full transition-all duration-300",
        disabled ? "opacity-60 cursor-not-allowed grayscale" : "hover:-translate-y-1"
      )}
    >
      <Card className="h-full min-h-[260px] sm:min-h-[300px] overflow-hidden border-border/50 bg-card shadow-md hover:shadow-xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="p-6 sm:p-8 flex flex-col h-full">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 sm:mb-6 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          
          <h3 className="text-lg sm:text-xl font-display font-semibold text-card-foreground mb-2 sm:mb-3">{title}</h3>
          <p className="text-card-foreground/70 text-sm leading-relaxed mb-6 sm:mb-8 flex-grow">
            {description}
          </p>

          <div className="flex items-center text-sm font-medium text-card-foreground group-hover:text-accent transition-colors">
            {disabled ? "Access Restricted" : "Launch Tool"}
            {!disabled && <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </div>
        </div>
      </Card>
    </button>
  );
}
