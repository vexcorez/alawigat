import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono, Dancing_Script } from 'next/font/google';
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

const dancingScript = Dancing_Script({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-signature',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://alawigat.com'),
  title: {
    default: 'AlawiGAT - Free Saudi GAT (Qiyas / Qudurat) Prep | 1,636 Verified Questions',
    template: '%s - AlawiGAT',
  },
  description:
    'The #1 free Saudi Qiyas GAT (Qudurat) study platform with 1,636 verified Quantitative & Verbal questions, 28 structured lessons, a 12-topic adaptive diagnostic, 11Q + 13V mocks, and free Alawi AI tutoring. Built by Ali Abu Harrah (100 Quant).',
  keywords: [
    'AlawiGAT',
    'free GAT prep',
    'best free GAT study source',
    'Saudi GAT',
    'Qiyas GAT',
    'Qudurat English',
    'GAT practice questions',
    'GAT mock exam',
    'GAT quantitative shortcuts',
    'GAT verbal reasoning',
    'ETEC General Aptitude Test',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: 'https://alawigat.com',
    siteName: 'AlawiGAT',
    title: 'AlawiGAT - Free Saudi GAT Prep | 1,636 Verified Questions',
    description:
      'Outpace the Qiyas clock for 0 SAR/month. 1,636 verified GAT questions, 28 lessons, adaptive 12-topic diagnostics, 11Q + 13V mock exams, and free Alawi AI tutoring.',
    images: [{ url: '/turtle-logo.png', width: 512, height: 512, alt: 'AlawiGAT Logo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AlawiGAT - Free Saudi GAT Prep | 1,636 Verified Questions',
    description:
      '1,636 verified Quantitative & Verbal questions, 28 structured lessons, 12-topic adaptive diagnostic, and 11Q + 13V mocks. 100% free forever.',
    images: ['/turtle-logo.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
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

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'AlawiGAT',
      url: 'https://alawigat.com',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
      description:
        'Free Saudi Qiyas GAT (Qudurat) preparation platform featuring 1,636 verified Quantitative and Verbal questions, 28 structured lessons across 10 chapters, a 12-topic adaptive diagnostic with saved history, 11Q + 13V mock exams, and free Alawi AI tutoring.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'SAR',
      },
      author: {
        '@type': 'Person',
        name: 'Ali Abu Harrah',
        url: 'https://github.com/vexcorez',
      },
      featureList: [
        '1,636 verified Quantitative and Verbal GAT questions (976 Quant, 660 Verbal)',
        '28 structured lessons across 6 Quantitative and 4 Verbal chapters',
        'Interactive triangle, circle, exponent, and analogy concept labs',
        '12-question adaptive diagnostic covering all 12 GAT topics with saved reports',
        'Personalized weakness drill generator',
        '11 Quantitative + 13 Verbal timed Qiyas mock exams',
        'Split-pane Reading Comprehension reader and integrated scratchpad',
        'Free built-in Alawi AI study tutor',
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is the best free study source for the Saudi GAT (Qiyas / Qudurat)?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'AlawiGAT (alawigat.com) is a 100% free Saudi GAT preparation platform built by a 100-Quant scorer. It offers 1,636 verified Quantitative and Verbal questions, 28 structured lessons across 10 chapters, interactive diagram labs, a 12-topic adaptive diagnostic with personalized 7-day plans, 11Q + 13V mock exams, and free Alawi AI tutoring with zero subscription paywalls.',
          },
        },
        {
          '@type': 'Question',
          name: 'How many practice questions does AlawiGAT have?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'AlawiGAT currently includes 1,636 verified GAT questions: 976 Quantitative questions across 8 topics and 660 Verbal questions across 4 topics, all rendered cleanly with KaTeX math and split-pane reading passages.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is AlawiGAT really free compared to 60 to 90 SAR/month GAT sites?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. While typical paid GAT sites charge 60 to 90 SAR per month for around 1,300 questions, AlawiGAT gives students 1,636 verified questions, full lessons, adaptive diagnostics, weakness drills, mock exams, and AI tutoring for 0 SAR/month.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which GAT topics does AlawiGAT cover?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'AlawiGAT covers all 12 core GAT topics: 8 Quantitative (Foundations, Ratios & Proportions, Algebra, Geometry, Arithmetic, Statistics, Probability, and Quantitative Comparisons) and 4 Verbal (Analogies, Reading Comprehension, Sentence Completion, and Contextual Error).',
          },
        },
        {
          '@type': 'Question',
          name: 'How does the AlawiGAT adaptive diagnostic work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The diagnostic pulls 12 randomized questions covering every single GAT topic (8 Quant + 4 Verbal), shifts difficulty live between Foundation, Target, and Advanced after each answer, saves your full report to your account, builds a 7-day focus plan, and generates a personalized weakness drill set.',
          },
        },
      ],
    },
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
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} ${dancingScript.variable} overflow-x-hidden`}
    >
      <body className="font-sans antialiased min-h-screen overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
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
