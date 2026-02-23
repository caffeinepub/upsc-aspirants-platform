import { type ReactNode } from 'react';
import Navigation from './Navigation';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';
import { SiX, SiFacebook, SiLinkedin } from 'react-icons/si';
import { Heart } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const currentYear = new Date().getFullYear();
  const appIdentifier = typeof window !== 'undefined' ? window.location.hostname : 'civils-compass';

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">{children}</main>
        <footer className="border-t bg-muted/30 mt-12">
          <div className="container mx-auto px-4 py-8">
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <h3 className="font-bold text-lg mb-3">CivilsCompass</h3>
                <p className="text-sm text-muted-foreground">
                  Your comprehensive platform for UPSC civil services exam preparation with daily updates, practice exams, and expert guidance.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-lg mb-3">Quick Links</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li><a href="/#/daily-updates" className="hover:text-foreground transition-colors">Daily Updates</a></li>
                  <li><a href="/#/exams" className="hover:text-foreground transition-colors">Exams</a></li>
                  <li><a href="/#/subscription" className="hover:text-foreground transition-colors">Subscription</a></li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-lg mb-3">Connect With Us</h3>
                <div className="flex gap-4">
                  <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                    <SiFacebook className="h-5 w-5" />
                  </a>
                  <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                    <SiX className="h-5 w-5" />
                  </a>
                  <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                    <SiLinkedin className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
            <div className="border-t mt-8 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
              <p>© {currentYear} CivilsCompass. All rights reserved.</p>
              <p className="flex items-center gap-1">
                Built with <Heart className="h-4 w-4 text-red-500 fill-red-500" /> using{' '}
                <a
                  href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(appIdentifier)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors font-medium"
                >
                  caffeine.ai
                </a>
              </p>
            </div>
          </div>
        </footer>
        <Toaster />
      </div>
    </ThemeProvider>
  );
}
