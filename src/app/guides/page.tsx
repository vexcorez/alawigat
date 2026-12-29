import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, FileText, Sparkles, Type } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import { QUANT_CHAPTERS, VERBAL_CHAPTERS } from '@/data/curriculum';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free English GAT Study Guides & Formula Sheets',
  description:
    'Free Saudi Qiyas GAT (Qudurat) study guides covering all 6 Quantitative chapters, 4 Verbal chapters, formula cheat sheet, and 4-week study plan. 100% free (0 SAR/month).',
  alternates: {
    canonical: '/guides',
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/guides`,
    title: 'Free English GAT Study Guides & Formula Sheets - AlawiGAT',
    description:
      'Complete free GAT (Qiyas / Qudurat) study guides, math formulas, verbal rules, and 15-second shortcuts written by a 100-Quant scorer.',
    images: [{ url: '/turtle-logo.png', width: 512, height: 512, alt: 'AlawiGAT' }],
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] font-sans">
      <header className="h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 shrink-0" aria-label="AlawiGAT Home">
          <TurtleMascot variant="logo" className="w-11 h-11" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
          <Link href="/" className="hover:text-[var(--text-primary)]">Home</Link>
          <Link href="/guides/gat-formula-sheet" className="hover:text-[var(--text-primary)]">Formula Sheet</Link>
          <Link href="/guides/best-free-gat-study-guide" className="hover:text-[var(--text-primary)]">Study Plan</Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/login" className="px-3 py-2 font-mono text-xs font-extrabold uppercase hover:underline">
            Sign In
          </Link>
          <BrutalButton href="/login?mode=signup" variant="split">
            Start Free
          </BrutalButton>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-12">
        {/* Hero */}
        <section className="space-y-4 max-w-3xl">
          <span className="nb-sticker">FREE PUBLIC GUIDES // 0 SAR</span>
          <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight leading-[0.98]">
            English GAT Study Guides &amp; Formula Sheets
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] font-medium leading-relaxed">
            Every chapter from AlawiGAT&apos;s <strong className="text-[var(--text-primary)]">28-lesson curriculum</strong> is publicly readable below with zero sign-up required. Study the shortcuts here, then create a free account to unlock all <strong className="text-[var(--text-primary)]">1,636 verified practice questions</strong>, the 12-topic adaptive diagnostic, and 11Q + 13V timed mock exams.
          </p>
        </section>

        {/* Featured Resource Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link
            href="/guides/gat-formula-sheet"
            className="nb-card rounded-2xl p-6 space-y-3 hover:bg-[var(--accent-soft)] transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Cheat Sheet</span>
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
              Complete GAT Formula Sheet &amp; Verbal Rules
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium leading-relaxed">
              Every essential Quantitative formula (divisibility, identities, percents, geometry, circles, clocks, averages, nCr) plus all Verbal trap checks on one clean reference page.
            </p>
          </Link>

          <Link
            href="/guides/best-free-gat-study-guide"
            className="nb-card rounded-2xl p-6 space-y-3 hover:bg-[var(--warm-soft)] transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>4-Week Blueprint</span>
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:translate-x-1 transition-transform" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
              Best Free GAT Study Guide &amp; 4-Week Plan
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium leading-relaxed">
              Exact Saudi Qiyas / Qudurat structure, 60-second pacing strategy, honest platform comparison (0 SAR vs. 60 to 90 SAR/mo paid sites), and a week-by-week 95+ plan.
            </p>
          </Link>
        </section>

        {/* Quantitative Chapter Guides */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[var(--accent-strong)]" />
              <span>Quantitative Guides (6 Chapters &middot; 18 Lessons)</span>
            </h2>
            <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
              976 Bank Questions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {QUANT_CHAPTERS.map((ch) => (
              <Link
                key={ch.id}
                href={`/guides/${ch.id}`}
                className="nb-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:bg-[var(--panel-subtle)] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] font-black uppercase">
                    <span className="text-[var(--accent-strong)]">Chapter {ch.chapterNumber}</span>
                    <span className="text-[var(--text-muted)]">{ch.lessons.length} lessons</span>
                  </div>
                  <h3 className="text-lg font-black uppercase leading-snug">{ch.title}</h3>
                  <p className="text-xs text-[var(--text-muted)] font-medium leading-relaxed">
                    {ch.summary}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-black uppercase text-[var(--accent-strong)] inline-flex items-center gap-1">
                  Read Guide <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Verbal Chapter Guides */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2">
              <Type className="w-5 h-5 text-[var(--warm)]" />
              <span>Verbal Guides (4 Chapters &middot; 10 Lessons)</span>
            </h2>
            <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
              660 Bank Questions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VERBAL_CHAPTERS.map((ch) => (
              <Link
                key={ch.id}
                href={`/guides/${ch.id}`}
                className="nb-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:bg-[var(--panel-subtle)] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] font-black uppercase">
                    <span className="text-[var(--warm)]">Chapter {ch.chapterNumber}</span>
                    <span className="text-[var(--text-muted)]">{ch.lessons.length} lessons</span>
                  </div>
                  <h3 className="text-lg font-black uppercase leading-snug">{ch.title}</h3>
                  <p className="text-xs text-[var(--text-muted)] font-medium leading-relaxed">
                    {ch.summary}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-black uppercase text-[var(--accent-strong)] inline-flex items-center gap-1">
                  Read Guide <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="nb-card-accent rounded-2xl p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[var(--accent-strong)]">
              <BookOpen className="w-4 h-4" />
              <span>Ready to Drill?</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              Unlock 1,636 Verified Questions Free
            </h2>
            <p className="text-sm text-[var(--text-muted)] font-medium">
              Free account includes the 12-topic adaptive diagnostic, personalized weakness drills, timed 11Q + 13V mocks, and Alawi AI tutoring. 0 SAR forever.
            </p>
          </div>
          <BrutalButton href="/login?mode=signup" variant="stacked">
            <span>Create Free Account</span>
            <ArrowRight className="w-4 h-4" />
          </BrutalButton>
        </section>
      </main>

      <footer className="border-t-2 border-[var(--ink-border)] px-4 sm:px-8 py-6 bg-[var(--bg-primary)]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-[var(--text-muted)]">
          <span className="font-extrabold text-[var(--text-primary)]">AlawiGAT // Ali Abu Harrah</span>
          <div className="flex items-center gap-5 font-bold uppercase">
            <Link href="/" className="hover:text-[var(--text-primary)]">Home</Link>
            <Link href="/guides/gat-formula-sheet" className="hover:text-[var(--text-primary)]">Formula Sheet</Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)]">Terms</Link>
            <Link href="/privacy" className="hover:text-[var(--text-primary)]">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
