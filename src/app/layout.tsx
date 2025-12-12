import type { Metadata } from 'next';
import './globals.css';
import './docs.css';
import 'leaflet/dist/leaflet.css';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout/app-shell';

// Leaflet's CSS for map rendering
import 'leaflet/dist/leaflet.css';


export const metadata: Metadata = {
  title: 'pNode Pulse',
  description: 'An analytics platform for Xandeum pNodes.',
  openGraph: {
    title: 'pNode Pulse',
    description: 'An analytics platform for Xandeum pNodes.',
    type: 'website',
  },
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
        <link href="https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&family=Bebas+Neue&family=Oswald:wght@200..700&family=Voltaire&family=Zain:ital,wght@0,200;0,300;0,400;0,700;0,800;0,900;1,300;1,400&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" integrity="sha512-SnH5WK+bZxgPHs44uWIX+LLJAJ9/2PkPKZ5QiAj6Ta86w+fsb2TkcmfRyVX3pBnMFcV7oQPJkl9QevSCWr3W6A==" crossOrigin="anonymous" referrerPolicy="no-referrer" />
      </head>
      <body className={cn("font-body antialiased", 'smooth-transition bg-background')}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
            <AppShell>
              {children}
            </AppShell>
            <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
