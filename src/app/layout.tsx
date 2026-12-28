import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { QuestionStoreProvider } from '@/context/QuestionStore';
import { LessonStoreProvider } from '@/context/LessonStore';
import ActivityTracker from '@/components/analytics/ActivityTracker';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'AlawiGAT - Outpace the Qiyas Clock',
    template: '%s - AlawiGAT',
  },
  description:
    'Neo-brutalist GAT study studio by Ali Abu Harrah. Interactive concept labs, 15-second shortcuts, adaptive diagnostics, and 11Q + 13V mocks.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', type: 'image/x-icon' },
      { url: '/icon.png?v=2', type: 'image/png' },
      { url: '/turtle-logo.png?v=2', type: 'image/png' },
    ],
    shortcut: '/favicon.ico?v=2',
    apple: [{ url: '/apple-icon.png?v=2', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F5F4EC' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0F0D' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} overflow-x-hidden`}
    >
      <body className="font-sans antialiased min-h-screen overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <ThemeProvider>
          <ActivityTracker />
          <QuestionStoreProvider>
            <LessonStoreProvider>{children}</LessonStoreProvider>
          </QuestionStoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
