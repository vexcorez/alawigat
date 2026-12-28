import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms governing your use of the AlawiGAT preparation platform.',
};

const SECTIONS = [
  {
    id: 'acceptance',
    title: '1. Using AlawiGAT',
    paragraphs: [
      'By creating an account or accessing AlawiGAT (website, installable web app, or connected Discord study tools), you agree to these Terms of Service. If you do not agree, please do not use the platform.',
      'We may update these terms as new features launch. When we make meaningful changes, we will update the revision date at the top of this page.',
    ],
  },
  {
    id: 'independence',
    title: '2. Independent Study Resource',
    paragraphs: [
      'AlawiGAT is an independent educational project. It is not affiliated with, endorsed by, or sponsored by Qiyas, the Education and Training Evaluation Commission (ETEC), or the Ministry of Education.',
      'All lessons, interactive diagrams, shortcuts, and mock exams are built for study and practice. While we aim for high accuracy, we cannot guarantee any specific score on your official exam.',
    ],
  },
  {
    id: 'accounts',
    title: '3. Accounts & Access',
    paragraphs: [
      'Anyone can view this public homepage and try the 10-question sampler. An account is required to access the full learning studio, question bank, mock exams, saved notes, AlawiGAT tutor, and analytics.',
      'You are responsible for keeping your login credentials secure. Please use an accurate email address so you can recover your account or verify sign-in.',
    ],
  },
  {
    id: 'study-tutor',
    title: '4. AlawiGAT Tutor',
    paragraphs: [
      'AlawiGAT generates hints, shortcuts, and step-by-step explanations using third-party language model providers via OpenRouter. AI answers can occasionally contain mistakes-always double-check math steps against the lesson or worked derivation.',
      'Do not submit sensitive personal information (like ID numbers, passwords, or payment details) into tutor chats.',
    ],
  },
  {
    id: 'acceptable-use',
    title: '5. Acceptable Use',
    paragraphs: [
      'Please use AlawiGAT strictly for personal, non-commercial exam preparation. You may not scrape or bulk-export questions, lessons, or answer keys from our site or APIs, attempt to bypass authentication or database security rules, or abuse rate limits.',
      'Accounts found disrupting the platform or attempting unauthorized data access may be suspended.',
    ],
  },
  {
    id: 'ip',
    title: '6. Content Ownership',
    paragraphs: [
      'The AlawiGAT interface, custom SVG diagrams, interactive labs, lesson write-ups, and study code belong to AlawiGAT. Your personal lesson notes remain yours.',
    ],
  },
  {
    id: 'contact',
    title: '7. Questions & Contact',
    paragraphs: [
      'If you spot a bug, question error, or policy concern, use the in-app Report button or reach us through the AlawiGAT Discord community.',
    ],
  },
];

export default function TermsOfServicePage() {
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
                Terms of Service
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                Plain-language rules for using AlawiGAT, written to be readable instead of buried in legalese.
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
              <Link href="/privacy" className="text-[var(--accent)] hover:underline">
                Read Privacy Policy &rarr;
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
