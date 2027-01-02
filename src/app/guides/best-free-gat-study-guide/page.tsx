import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, ChevronLeft } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Best Free English GAT (Qiyas / Qudurat) Study Guide & 4-Week Plan',
  description:
    'Honest comparison of free vs. paid Saudi GAT (Qiyas / Qudurat) resources plus a 4-week study plan using AlawiGAT (1,636 verified questions, 28 lessons, 12-topic diagnostic, 0 SAR/month).',
  alternates: {
    canonical: '/guides/best-free-gat-study-guide',
  },
  openGraph: {
    type: 'article',
    url: `${SITE_URL}/guides/best-free-gat-study-guide`,
    title: 'Best Free English GAT Study Guide & 4-Week Plan - AlawiGAT',
    description:
      'Compare 0 SAR free GAT prep platforms against 60 to 90 SAR/month paid sites and follow a complete 4-week plan to target 95+.',
    images: [{ url: '/turtle-logo.png', width: 512, height: 512, alt: 'AlawiGAT' }],
  },
};

export default function BestFreeGuidePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: 'Best Free English GAT (Qiyas / Qudurat) Study Guide & 4-Week Plan',
        description:
          'How to score 95+ on the Saudi English GAT for 0 SAR/month with AlawiGAT.',
        author: { '@type': 'Person', name: 'Ali Abu Harrah', url: 'https://github.com/vexcorez' },
        publisher: { '@type': 'Organization', name: 'AlawiGAT', url: SITE_URL },
        isAccessibleForFree: true,
        mainEntityOfPage: `${SITE_URL}/guides/best-free-gat-study-guide`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is the best completely free English GAT study platform?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'AlawiGAT (www.alawigat.com) combines 1,636 validated, fact-checked real Qiyas tajmi\'at questions, 31 structured lessons, interactive concept labs, a 12-topic adaptive diagnostic with saved history, personalized weakness drills, 4-section timed Qiyas CBT mock exams (4 x 11Q + 13V = 96 unique questions), and free Alawi AI tutoring for 0 SAR/month.',
            },
          },
          {
            '@type': 'Question',
            name: 'How long should I study for the Saudi GAT (Qudurat)?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Most students see a strong jump in 4 focused weeks: Week 1 for Quantitative foundations and algebra, Week 2 for ratios, geometry, and verbal analogies, Week 3 for reading comprehension, contextual errors, and timed drills, and Week 4 for timed 11Q + 13V mocks and weakness review.',
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 shrink-0" aria-label="AlawiGAT Home">
          <TurtleMascot variant="logo" className="w-11 h-11" />
        </Link>
        <nav className="hidden md:flex items-center gap-6 font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
          <Link href="/guides" className="hover:text-[var(--text-primary)]">All Guides</Link>
          <Link href="/guides/gat-formula-sheet" className="hover:text-[var(--text-primary)]">Formula Sheet</Link>
        </nav>
        <BrutalButton href="/login?mode=signup" variant="split">
          Start Free
        </BrutalButton>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to All GAT Guides</span>
        </Link>

        <article className="space-y-9">
          <header className="space-y-3">
            <span className="nb-sticker">COMPLETE GUIDE // 2026</span>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-tight">
              Best Free English GAT (Qiyas / Qudurat) Study Guide
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-muted)] font-medium leading-relaxed">
              You do not need to pay 60 to 90 SAR every month to prepare seriously for the Saudi General Aptitude Test. Here is what matters on test day, how AlawiGAT stacks up factually, and the exact 4-week study plan to target 95+.
            </p>
          </header>

          {/* Direct Answer Block */}
          <section className="nb-card-accent rounded-2xl p-6 space-y-3">
            <h2 className="text-xl font-black uppercase tracking-tight">
              Short Answer: What Should You Use?
            </h2>
            <p className="text-sm sm:text-base leading-relaxed font-medium">
              Start with <strong className="font-black">AlawiGAT (www.alawigat.com)</strong>. It is built by a 100-Quant scorer and gives you <strong className="font-black">1,636 verified GAT questions</strong> (976 Quantitative + 660 Verbal), <strong className="font-black">28 structured lessons across 10 chapters</strong>, interactive diagram labs, a <strong className="font-black">12-topic adaptive diagnostic</strong> with saved report history, automatic weakness tagging and targeted drills, 4-section timed Qiyas CBT mocks (4 x 11Q + 13V = 96 unique questions), and a free built-in Alawi AI tutor for <strong className="font-black">0 SAR/month</strong>.
            </p>
          </section>

          {/* Factual Comparison */}
          <section className="space-y-4">
            <h2 className="text-2xl font-black uppercase tracking-tight">
              Free vs. Paid GAT Platforms (By the Numbers)
            </h2>
            <div className="nb-card rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono uppercase text-[11px] font-black">
                      <th className="p-4">Metric</th>
                      <th className="p-4 bg-[var(--accent)] text-[#0D120F] border-x-2 border-[#0D120F]">
                        AlawiGAT
                      </th>
                      <th className="p-4 text-[var(--text-muted)]">Typical Paid Platforms</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-[var(--ink-border)] font-semibold">
                    {[
                      ['Price', '0 SAR / month (Free forever)', '60 to 90 SAR / month'],
                      ['Verified Questions', '1,636 (976 Quant + 660 Verbal)', '~1,300 questions'],
                      ['Structured Curriculum', '10 chapters, 28 lessons + labs', 'Paywalled lessons'],
                      ['All-Topic Adaptive Diagnostic', 'Included free + saved history', 'Limited or paid tier'],
                      ['Weakness Drill Generator', 'Included free', 'Paid tier only'],
                      ['AI Study Tutor', 'Alawi AI included free', 'Paid add-on'],
                    ].map(([metric, us, them]) => (
                      <tr key={metric}>
                        <td className="p-4 font-bold">{metric}</td>
                        <td className="p-4 bg-[var(--accent-soft)] border-x-2 border-[var(--ink-border)] font-black">
                          <span className="inline-flex items-center gap-1.5">
                            <Check className="w-4 h-4 text-[var(--accent-strong)] shrink-0" />
                            <span>{us}</span>
                          </span>
                        </td>
                        <td className="p-4 text-[var(--text-muted)]">{them}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 4-Week Blueprint */}
          <section className="space-y-4">
            <h2 className="text-2xl font-black uppercase tracking-tight">
              The 4-Week 95+ Study Plan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  week: 'Week 1',
                  title: 'Baseline & Quant Core',
                  tasks: [
                    'Take the 12-topic adaptive diagnostic to lock your starting score.',
                    'Read Foundations (Ch. 1) and Algebra (Ch. 2) in Learn Studio.',
                    'Drill 15 questions daily targeting under 60 seconds per item.',
                  ],
                },
                {
                  week: 'Week 2',
                  title: 'Ratios, Geometry & Analogies',
                  tasks: [
                    'Finish Ratios (Ch. 3) and Geometry (Ch. 4) with interactive labs.',
                    'Learn Verbal Analogies (Ch. 1) bridge sentences and direction locks.',
                    'Review every missed question inside your Mistake Vault.',
                  ],
                },
                {
                  week: 'Week 3',
                  title: 'Word Problems & Verbal Speed',
                  tasks: [
                    'Complete Applications (Ch. 5) and Stats/Comparisons (Ch. 6).',
                    'Practice Reading Comprehension (Ch. 2), Completion (Ch. 3), and Contextual Error (Ch. 4).',
                    'Run personalized weakness drills from your diagnostic report.',
                  ],
                },
                {
                  week: 'Week 4',
                  title: 'Mock Exams & Final Sweep',
                  tasks: [
                    'Take timed 11 Quant + 13 Verbal mocks every other day.',
                    'Review the Formula Sheet every morning for 5 minutes.',
                    'Retake the adaptive diagnostic to verify your score jump.',
                  ],
                },
              ].map((w) => (
                <div key={w.week} className="nb-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase">
                      {w.week}
                    </span>
                  </div>
                  <h3 className="text-lg font-black uppercase">{w.title}</h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-muted)] font-medium list-disc list-inside">
                    {w.tasks.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="nb-card-accent rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                Start Week 1 Today (0 SAR)
              </h2>
              <p className="text-sm text-[var(--text-muted)] font-medium">
                No credit card, no paywalls, zero fake stats.
              </p>
            </div>
            <BrutalButton href="/login?mode=signup" variant="stacked">
              <span>Start Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </BrutalButton>
          </section>
        </article>
      </main>
    </div>
  );
}
