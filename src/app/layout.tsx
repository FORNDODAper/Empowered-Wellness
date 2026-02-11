
import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { AppStateSync } from '@/components/shared/app-state-sync';
import { DashboardPageProvider } from '@/hooks/use-dashboard-page';
import { PublicPageProvider } from '@/hooks/use-public-page';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

export const metadata: Metadata = {
  title: 'Empowered Wellness',
  description: 'Your partner in health and well-being.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <NextThemesProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          storageKey="app-theme"
        >
          <PublicPageProvider>
            <DashboardPageProvider>
              <AppStateSync />
              <div id="root">
                {children}
              </div>
              <Toaster />
            </DashboardPageProvider>
          </PublicPageProvider>
        </NextThemesProvider>
      </body>
    </html>
  );
}
