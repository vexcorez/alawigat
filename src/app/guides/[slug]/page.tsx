import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowRight, ChevronLeft, Target, Zap } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import { BrutalButton } from '@/components/ui/BrutalPrimitives';
import MathText from '@/components/math/MathText';
import StepVisualCard from '@/components/learn/StepVisualCard';
import { CURRICULUM_CHAPTERS } from '@/data/curriculum';
import { SITE_URL } from '@/lib/site';

export function generateStaticParams() {
  return CURRICULUM_CHAPTERS.map((ch) => ({ slug: ch.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const chapter = CURRICULUM_CHAPTERS.find((c) => c.id === slug);
  if (!chapter) {
    return { title: 'Guide Not Found' };
  }
  const trackLabel = chapter.section === 'quantitative' ? 'Quantitative' : 'Verbal';
  return {
    title: `${chapter.title} (GAT ${trackLabel} Guide)`,
    description: `Free Saudi GAT (Qiyas / Qudurat) ${trackLabel} guide: ${chapter.summary} Includes ${chapter.lessons.length} structured lessons, formulas, traps, and worked examples.`,
    alternates: {
      canonical: `/guides/${chapter.id}`,
    },
    openGraph: {
      type: 'article',
      url: `${SITE_URL}/guides/${chapter.id}`,
      title: `${chapter.title} - Free GAT ${trackLabel} Guide | AlawiGAT`,
      description: chapter.summary,
      images: [{ url: '/turtle-logo.png', width: 512, height: 512, alt: 'AlawiGAT' }],
    },
  };
}

export default async function ChapterGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = CURRICULUM_CHAPTERS.findIndex((c) => c.id === slug);
  if (idx === -1) notFound();

  const chapter = CURRICULUM_CHAPTERS[idx];
  const prevChapter = idx > 0 ? CURRICULUM_CHAPTERS[idx - 1] : null;
  const nextChapter = idx < CURRICULUM_CHAPTERS.length - 1 ? CURRICULUM_CHAPTERS[idx + 1] : null;
  const trackLabel = chapter.section === 'quantitative' ? 'Quantitative' : 'Verbal';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: `${chapter.title} - Free GAT ${trackLabel} Guide`,
        description: chapter.summary,
        author: {
          '@type': 'Person',
          name: 'Ali Abu Harrah',
          url: 'https://github.com/vexcorez',
        },
        publisher: {
          '@type': 'Organization',
          name: 'AlawiGAT',
          url: SITE_URL,
        },
        mainEntityOfPage: `${SITE_URL}/guides/${chapter.id}`,
        isAccessibleForFree: true,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'AlawiGAT', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Free GAT Guides', item: `${SITE_URL}/guides` },
          {
            '@type': 'ListItem',
            position: 3,
            name: chapter.title,
            item: `${SITE_URL}/guides/${chapter.id}`,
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
          <Link href="/guides/best-free-gat-study-guide" className="hover:text-[var(--text-primary)]">Study Plan</Link>
        </nav>

        <BrutalButton href="/login?mode=signup" variant="split">
          Practice Free
        </BrutalButton>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to All GAT Guides</span>
        </Link>

        {/* Chapter Hero */}
        <article className="space-y-8">
          <header className="nb-card-accent rounded-2xl p-6 sm:p-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-black uppercase">
              <span className="nb-sticker">
                {trackLabel} // Chapter {chapter.chapterNumber}
              </span>
              <span className="px-2.5 py-1 rounded-md border-2 border-[var(--ink-border)] bg-[var(--card-bg)]">
                {chapter.lessons.length} Lessons
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
              {chapter.title}
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-muted)] font-medium leading-relaxed">
              {chapter.summary}
            </p>
          </header>

          {/* Table of Contents */}
          <nav className="nb-card rounded-2xl p-5 space-y-3" aria-label="Chapter lessons">
            <div className="font-mono text-xs font-black uppercase text-[var(--text-muted)]">
              In This Guide
            </div>
            <ul className="space-y-1.5 text-sm font-bold">
              {chapter.lessons.map((lesson) => (
                <li key={lesson.id}>
                  <a
                    href={`#${lesson.id}`}
                    className="hover:text-[var(--accent-strong)] inline-flex items-center gap-2"
                  >
                    <span className="font-mono text-xs text-[var(--accent-strong)]">
                      {lesson.number}
                    </span>
                    <span>{lesson.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* All Lessons */}
          {chapter.lessons.map((lesson) => (
            <section
              key={lesson.id}
              id={lesson.id}
              className="space-y-5 scroll-mt-24 pt-2"
            >
              <div className="border-b-2 border-[var(--ink-border)] pb-3 space-y-2">
                <div className="font-mono text-xs font-black uppercase text-[var(--accent-strong)]">
                  Lesson {lesson.number} &middot; {lesson.estMinutes} min read
                </div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  {lesson.title}
                </h2>
                <p className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-start gap-2">
                  <Target className="w-4 h-4 text-[var(--accent-strong)] shrink-0 mt-0.5" />
                  <span>{lesson.goal}</span>
                </p>
              </div>

              {lesson.steps.map((step, sIdx) => (
                <div key={step.id} className="nb-card rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] font-mono text-[10px] font-black uppercase">
                      Idea {String(sIdx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-lg font-black uppercase tracking-tight">
                      {step.title}
                    </h3>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-[var(--text-primary)]">
                    <MathText text={step.explanation} />
                  </p>

                  {step.formula && (
                    <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] p-4 text-center overflow-x-auto space-y-1.5">
                      <MathText text={`$$${step.formula.expression}$$`} displayMode />
                      {step.formula.note && (
                        <p className="text-xs text-[var(--text-muted)] font-medium">
                          <MathText text={step.formula.note} />
                        </p>
                      )}
                    </div>
                  )}

                  {step.visual && <StepVisualCard visual={step.visual} />}

                  <div className="rounded-xl border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)]/60 p-4 space-y-1.5 text-sm">
                    <div className="font-mono text-[10px] font-black uppercase text-[var(--text-muted)]">
                      Quick Example
                    </div>
                    <div className="font-bold">
                      <MathText text={step.miniExample.problem} />
                    </div>
                    <div className="text-[var(--text-muted)] font-medium">
                      <strong className="text-[var(--accent-strong)] font-mono text-[10px] uppercase mr-1">
                        Solution:
                      </strong>
                      <MathText text={step.miniExample.solution} />
                    </div>
                  </div>

                  {step.trapWarning && (
                    <div className="rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] p-3.5 text-[#0D120F] text-xs sm:text-sm font-bold flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-mono uppercase text-[11px] mr-1">Qiyas Trap:</strong>
                        <MathText text={step.trapWarning} />
                      </span>
                    </div>
                  )}
                </div>
              ))}

              {lesson.referenceTables && lesson.referenceTables.length > 0 && (
                <div className="space-y-4">
                  {lesson.referenceTables.map((tbl) => (
                    <div key={tbl.id} className="nb-card rounded-2xl overflow-hidden">
                      <div className="px-5 py-3 bg-[var(--panel-subtle)] border-b-2 border-[var(--ink-border)] font-black uppercase text-sm">
                        {tbl.title}
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs sm:text-sm">
                          <thead>
                            <tr className="border-b-2 border-[var(--ink-border)] bg-[var(--accent)] text-[#0D120F] font-mono text-[11px] font-black uppercase">
                              {tbl.headers.map((h, hi) => (
                                <th key={hi} className={`px-4 py-2.5 ${hi > 0 ? 'border-l-2 border-[#0D120F]' : ''}`}>
                                  <MathText text={h} />
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y-2 divide-[var(--ink-border)]">
                            {tbl.rows.map((row, ri) => (
                              <tr key={ri}>
                                {row.map((cell, ci) => (
                                  <td key={ci} className={`px-4 py-2.5 ${ci === 0 ? 'font-bold' : 'font-medium'} ${ci > 0 ? 'border-l-2 border-[var(--ink-border)]' : ''}`}>
                                    <MathText text={cell} />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {lesson.questionFormats && lesson.questionFormats.length > 0 && (
                <div className="space-y-3">
                  <div className="font-mono text-xs font-black uppercase text-[var(--accent-strong)]">
                    Qiyas Question Formats ({lesson.questionFormats.length})
                  </div>
                  <div className="space-y-3">
                    {lesson.questionFormats.map((fmt) => (
                      <div key={fmt.id} className="nb-card rounded-2xl p-5 space-y-2.5 text-sm">
                        <div className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">
                          {fmt.formatTag}
                        </div>
                        <h3 className="text-base font-black uppercase">{fmt.title}</h3>
                        <p className="text-xs text-[var(--text-muted)] font-semibold">
                          <strong>How to spot:</strong> <MathText text={fmt.howToSpot} />
                        </p>
                        <div className="font-bold">
                          <MathText text={fmt.exampleProblem} />
                        </div>
                        <div className="p-3 rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] text-[#0D120F] text-xs font-bold">
                          <strong>Shortcut:</strong> <MathText text={fmt.shortcutMove} />
                        </div>
                        <div className="text-xs font-mono font-black text-[var(--accent-strong)]">
                          Answer: <MathText text={fmt.answer} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Worked Walkthrough */}
              <div className="nb-card rounded-2xl overflow-hidden">
                <div className="px-5 py-3 bg-[#0D120F] text-[#F5F4EC] flex items-center justify-between font-mono text-[11px] font-black uppercase">
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    Worked Exam Problem
                  </span>
                  <span>{lesson.walkthrough.shortcutLabel}</span>
                </div>
                <div className="p-5 sm:p-6 space-y-4 text-sm">
                  <div className="font-bold text-base whitespace-pre-line">
                    <MathText text={lesson.walkthrough.problem} />
                  </div>
                  <div className="rounded-xl bg-[var(--warm)] border-2 border-[#0D120F] p-3.5 text-[#0D120F] font-bold">
                    <MathText text={lesson.walkthrough.shortcutText} />
                  </div>
                  <ol className="space-y-2">
                    {lesson.walkthrough.steps.map((ws, wi) => (
                      <li
                        key={wi}
                        className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--panel-subtle)]"
                      >
                        <div className="font-mono text-[10px] font-black uppercase text-[var(--accent-strong)]">
                          Step {wi + 1}: {ws.title}
                        </div>
                        <div className="font-medium mt-0.5">
                          <MathText text={ws.body} />
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="flex items-center justify-between pt-2 border-t-2 border-[var(--ink-border)] font-mono text-xs font-black uppercase">
                    <span className="text-[var(--text-muted)]">Answer</span>
                    <span className="px-3 py-1 rounded-lg bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F]">
                      <MathText text={lesson.walkthrough.correctValue} />
                    </span>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </article>

        {/* CTA to Drill Real Questions */}
        <section className="nb-card-accent rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
              Practice {chapter.title} Free
            </h2>
            <p className="text-sm text-[var(--text-muted)] font-medium">
              Test yourself on AlawiGAT&apos;s 1,636 verified questions with instant shortcuts and Alawi AI tutoring (0 SAR forever).
            </p>
          </div>
          <BrutalButton href="/login?mode=signup" variant="stacked">
            <span>Start Free Practice</span>
            <ArrowRight className="w-4 h-4" />
          </BrutalButton>
        </section>

        {/* Prev / Next Guides */}
        <nav className="flex flex-wrap items-center justify-between gap-4 pt-2 font-mono text-xs font-black uppercase">
          {prevChapter ? (
            <Link href={`/guides/${prevChapter.id}`} className="hover:text-[var(--accent-strong)]">
              &larr; {prevChapter.title}
            </Link>
          ) : (
            <span />
          )}
          {nextChapter && (
            <Link href={`/guides/${nextChapter.id}`} className="hover:text-[var(--accent-strong)]">
              {nextChapter.title} &rarr;
            </Link>
          )}
        </nav>
      </main>
    </div>
  );
}
