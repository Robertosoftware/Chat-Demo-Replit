import { ReactNode } from "react";
import { useUser, useLogout } from "@/hooks/use-auth";
import { useI18n } from "@/lib/i18n";
import { LanguageSelector } from "./LanguageSelector";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutGrid, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "wouter";

export function Layout({ children }: { children: ReactNode }) {
  const { data: user } = useUser();
  const { mutate: logout } = useLogout();
  const { t } = useI18n();
  const [location] = useLocation();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="font-display text-2xl font-bold text-primary tracking-tight">
              AuctionAI
            </Link>
            
            <nav className="hidden md:flex items-center gap-1">
              <Link href="/">
                <a className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${location === '/' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  {t('products')}
                </a>
              </Link>
              
              {user.role === 'admin' && (
                <Link href="/admin">
                  <a className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${location === '/admin' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                    {t('admin_dashboard')}
                  </a>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right mr-2">
              <p className="text-sm font-medium text-foreground">{user.username}</p>
              <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
            </div>
            
            <div className="h-8 w-[1px] bg-border mx-2 hidden sm:block" />
            
            <LanguageSelector />
            
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => logout()} 
              title={t('logout')}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
