import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How AlawiGAT handles your account, study progress, notes, and AI chat requests.',
};

const SECTIONS = [
  {
    id: 'collect',
    title: '1. What We Collect',
    paragraphs: [
      'Account details: When you sign up with email or Discord, we store your email address, display name, target score goal, and chosen exam date. Passwords are handled and hashed by Supabase Auth.',
      'Study activity: When signed in on study routes (Dashboard, Learn, Practice, Mock Exam, Analytics), we record your answered questions, selected choices, time spent per question, mock exam results, completed lessons, and any personal notes or highlights you save.',
      'We do not run third-party advertising trackers, sell personal data, or collect browser fingerprints.',
    ],
  },
  {
    id: 'use',
    title: '2. How We Use Your Data',
    paragraphs: [
      'Your study records power your real accuracy metrics, pace vs the 60-second GAT target, weakest-topic recommendations, and cross-device sync for lessons, pins, and notes.',
      'Your email is only used for authentication, verification, and password resets.',
    ],
  },
  {
    id: 'ai',
    title: '3. AlawiGAT Processing',
    paragraphs: [
      'When you ask AlawiGAT for a hint or explanation, the current question context, your selected option, and your chat messages are sent to OpenRouter to generate a response from available language models. We do not include your email address or account name in that request.',
      'Please avoid typing sensitive personal details into AlawiGAT chat messages.',
    ],
  },
  {
    id: 'storage',
    title: '4. Storage & Security',
    paragraphs: [
      'Cloud data is hosted on Supabase managed PostgreSQL with Row Level Security (RLS), so students can only read or update their own private study records, notes, and attempts.',
      'We also cache lesson data, question banks, and pending offline activity in your browser LocalStorage so the app stays fast and resilient on unstable mobile connections.',
    ],
  },
  {
    id: 'discord',
    title: '5. Discord Integration',
    paragraphs: [
      'If you join our Discord server or view automated daily question posts, only curriculum content (questions, diagrams, and explanations) is broadcast. Private student scores and account details are never posted publicly.',
    ],
  },
  {
    id: 'rights',
    title: '6. Your Rights & Data Deletion',
    paragraphs: [
      'You can clear your local study history or reset your practice data directly in Settings. You can also request a full export or permanent deletion of your account and cloud study history at any time through our Discord support channel.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
      <header className="h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
        <Link
          href="/"
          className="w-11 h-11 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--accent)] shadow-[2px_2px_0px_var(--shadow-ink)] flex items-center justify-center p-1 tactile-press"
          aria-label="AlawiGAT Home"
        >
          <TurtleMascot className="w-full h-full" />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-10 items-start">
          {/* Sticky Table of Contents */}
          <aside className="hidden lg:block sticky top-24 space-y-2 text-xs">
            <div className="font-bold uppercase tracking-wider text-[var(--text-muted)] px-2 mb-3">
              On this page
            </div>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block px-2 py-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--panel-subtle)] transition-colors font-medium"
              >
                {s.title}
              </a>
            ))}
          </aside>

          {/* Editorial Content */}
          <article className="space-y-8 max-w-2xl">
            <header className="space-y-3 pb-6 border-b border-[var(--border-subtle)]">
              <div className="text-xs font-semibold text-[var(--accent)]">
                Last updated December 2026
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Privacy Policy
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                What data AlawiGAT collects, why we store it, and how you control it.
              </p>
            </header>

            <div className="space-y-8">
              {SECTIONS.map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-24 space-y-2.5">
                  <h2 className="text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
                    {s.title}
                  </h2>
                  {s.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                      {p}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            <div className="pt-6 border-t border-[var(--border-subtle)] flex items-center gap-4 text-xs font-semibold">
              <Link href="/terms" className="text-[var(--accent)] hover:underline">
                Read Terms of Service &rarr;
              </Link>
              <Link href="/login" className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                Sign In
              </Link>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
