import { ReactNode, useState } from "react";
import { useUser, useLogout } from "@/hooks/use-auth";
import { useI18n } from "@/lib/i18n";
import { LanguageSelector } from "./LanguageSelector";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LogOut, Menu } from "lucide-react";
import { Link, useLocation } from "wouter";

export function Layout({ children }: { children: ReactNode }) {
  const { data: user } = useUser();
  const { mutate: logout } = useLogout();
  const { t } = useI18n();
  const [location] = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-primary/85 backdrop-blur-md">
        <div className="container mx-auto px-4 h-12 md:h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-8">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-primary-foreground/90 hover:text-primary-foreground hover:bg-accent/10"
                onClick={() => setMobileNavOpen(true)}
                aria-label={t('products')}
              >
                <Menu className="w-5 h-5" />
              </Button>
              <SheetContent side="left" className="w-72 p-6">
                <SheetHeader className="mb-6">
                  <SheetTitle className="font-display text-xl">TBAuctions</SheetTitle>
                </SheetHeader>
                <div className="space-y-2">
                  <Link
                    href="/"
                    onClick={() => setMobileNavOpen(false)}
                    className={`block px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${location === '/' ? 'bg-accent/20 text-accent-foreground' : 'text-foreground/80 hover:text-foreground hover:bg-accent/10'}`}
                  >
                    {t('products')}
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileNavOpen(false)}
                      className={`block px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${location === '/admin' ? 'bg-accent/20 text-accent-foreground' : 'text-foreground/80 hover:text-foreground hover:bg-accent/10'}`}
                    >
                      {t('admin_dashboard')}
                    </Link>
                  )}
                </div>
                <div className="mt-6 border-t border-border pt-4 space-y-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">{user.username}</p>
                    <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                  </div>
                  <LanguageSelector />
                  <Button
                    variant="ghost"
                    onClick={() => logout()}
                    className="w-full justify-start text-foreground/80 hover:text-foreground"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {t('logout')}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/" className="hidden md:block font-display text-2xl font-bold text-primary-foreground tracking-tight">
              TBAuctions
            </Link>
            
            <nav className="hidden md:flex items-center gap-1">
              <Link href="/" className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${location === '/' ? 'bg-accent/20 text-accent-foreground' : 'text-primary-foreground/80 hover:text-primary-foreground'}`}>
                {t('products')}
              </Link>
              
              {user.role === 'admin' && (
                <Link href="/admin" className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${location === '/admin' ? 'bg-accent/20 text-accent-foreground' : 'text-primary-foreground/80 hover:text-primary-foreground'}`}>
                  {t('admin_dashboard')}
                </Link>
              )}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <div className="hidden sm:block text-right mr-2">
              <p className="text-sm font-medium text-primary-foreground">{user.username}</p>
              <p className="text-xs text-primary-foreground/70 capitalize">{user.role}</p>
            </div>
            
            <div className="h-8 w-[1px] bg-primary-foreground/30 mx-2 hidden sm:block" />
            
            <LanguageSelector />
            
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => logout()} 
              title={t('logout')}
              className="text-primary-foreground/80 hover:text-accent hover:bg-accent/10"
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
