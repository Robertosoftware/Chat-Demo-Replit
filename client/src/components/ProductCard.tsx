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
        "group relative text-left w-full transition-all duration-300",
        disabled ? "opacity-60 cursor-not-allowed grayscale" : "hover:-translate-y-1"
      )}
    >
      <Card className="h-full overflow-hidden border-border/50 bg-white shadow-sm hover:shadow-xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="p-8 flex flex-col h-full">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
            <Icon className="w-6 h-6" />
          </div>
          
          <h3 className="text-xl font-display font-semibold text-foreground mb-3">{title}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed mb-8 flex-grow">
            {description}
          </p>

          <div className="flex items-center text-sm font-medium text-primary group-hover:text-accent transition-colors">
            {disabled ? "Access Restricted" : "Launch Tool"}
            {!disabled && <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </div>
        </div>
      </Card>
    </button>
  );
}
