import { cookies } from 'next/headers';
import { z } from 'zod';
import { streamTutor } from '@/lib/alawi-ai';
import { createClient as createServerSupabase } from '@/utils/supabase/server';

export const maxDuration = 60;

const topicStatSchema = z.object({
  topic: z.string().max(120),
  category: z.enum(['quantitative', 'verbal']),
  correct: z.number().int().min(0).max(50),
  total: z.number().int().min(0).max(50),
  avgSeconds: z.number().min(0).max(3600),
});

const recordSchema = z.object({
  questionId: z.string().max(120),
  category: z.enum(['quantitative', 'verbal']),
  topic: z.string().max(120),
  difficulty: z.string().max(40),
  selectedOption: z.string().max(10),
  correctOption: z.string().max(10),
  isCorrect: z.boolean(),
  seconds: z.number().min(0).max(3600),
});

const inputSchema = z.object({
  overallLevel: z.string().max(80),
  quantCorrect: z.number().int().min(0).max(50),
  quantTotal: z.number().int().min(0).max(50),
  verbalCorrect: z.number().int().min(0).max(50),
  verbalTotal: z.number().int().min(0).max(50),
  avgSeconds: z.number().min(0).max(3600),
  topicStats: z.array(topicStatSchema).max(30),
  missedTopics: z.array(z.string().max(120)).max(20),
  records: z.array(recordSchema).max(50).optional(),
});

const FAST_DIAGNOSTIC_LIMITS = {
  firstTokenMs: 5500,
  idleMs: 7000,
  attemptMs: 16000,
  totalMs: 28000,
};

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

function getWeakestTopicKeys(data: z.infer<typeof inputSchema>): string[] {
  const missed = [...data.topicStats]
    .filter((t) => t.total > 0 && t.correct < t.total)
    .sort((a, b) => a.correct / a.total - b.correct / b.total || b.avgSeconds - a.avgSeconds)
    .map((t) => t.topic);
  if (missed.length > 0) return missed.slice(0, 5);
  return [...data.topicStats]
    .filter((t) => t.total > 0)
    .sort((a, b) => b.avgSeconds - a.avgSeconds)
    .slice(0, 3)
    .map((t) => t.topic);
}

function buildDeterministicPlan(data: z.infer<typeof inputSchema>) {
  const weakKeys = getWeakestTopicKeys(data);
  const weakTopics = weakKeys.map((k) => k.replace(/_/g, ' '));

  const primary = weakTopics[0] || 'geometry';
  const secondary = weakTopics[1] || 'algebra';
  const tertiary = weakTopics[2] || 'analogy';
  const paceNote =
    data.avgSeconds > 60
      ? `Your pace averaged ${Math.round(data.avgSeconds)}s/question; aim to trim that under 60s using 15-second shortcuts.`
      : `Your pace averaged ${Math.round(data.avgSeconds)}s/question, which is strong speed; lock in accuracy next.`;

  return {
    source: 'rule_based' as const,
    summary: `Diagnosed at ${data.overallLevel} (${data.quantCorrect}/${data.quantTotal} Quant, ${data.verbalCorrect}/${data.verbalTotal} Verbal). ${paceNote}`,
    priorities: [
      `Review ${primary} chapters in Learn Studio and finish every quick check.`,
      `Run your personalized weakness drill targeting ${secondary} under a 60s pace.`,
      `Practice ${tertiary} with strict elimination to avoid Qiyas trap choices.`,
    ],
    days: [
      { day: 'Day 1', focus: `Learn ${primary}`, task: 'Complete the matching Learn Studio chapter and worked example.' },
      { day: 'Day 2', focus: `Drill ${primary}`, task: 'Solve 12 targeted practice questions aiming under 60s each.' },
      { day: 'Day 3', focus: `Build ${secondary}`, task: 'Study shortcut rules and review every missed question.' },
      { day: 'Day 4', focus: `Sharpen ${tertiary}`, task: 'Complete 15 drills and use Alawi AI for traps you miss.' },
      { day: 'Day 5', focus: 'Timed Mock', task: 'Run an 11 Quant + 13 Verbal mock exam in the Mock Arena.' },
      { day: 'Day 6', focus: 'Mistake Sweep', task: 'Redo missed questions from your mock exam without hints.' },
      { day: 'Day 7', focus: 'Re-Diagnostic', task: 'Retake the 12-question adaptive diagnostic to measure your jump.' },
    ],
  };
}

function cleanText(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/\u2014/g, ', ').replace(/\*\*/g, '').trim();
}

export async function GET() {
  if (!hasSupabaseConfig()) {
    return Response.json({ sessions: [] });
  }

  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return Response.json({ error: 'Please sign in first.' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('diagnostic_sessions')
      .select(
        'id, overall_level, total_correct, total_questions, quant_correct, quant_total, verbal_correct, verbal_total, avg_seconds, weakest_topics, topic_stats, records, plan, plan_source, created_at'
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      return Response.json({ sessions: [], warning: error.message });
    }

    return Response.json({ sessions: data || [] });
  } catch {
    return Response.json({ error: 'Unable to load diagnostic history.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let supabase: ReturnType<typeof createServerSupabase> | null = null;
  let userId: string | null = null;

  if (hasSupabaseConfig()) {
    try {
      const cookieStore = await cookies();
      supabase = createServerSupabase(cookieStore);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return Response.json({ error: 'Please sign in first.' }, { status: 401 });
      }
      userId = user.id;
    } catch {
      return Response.json({ error: 'Authentication required.' }, { status: 401 });
    }
  }

  let parsed;
  try {
    parsed = inputSchema.safeParse(await request.json());
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }
  if (!parsed.success) {
    return Response.json({ error: 'Invalid diagnostic summary.' }, { status: 400 });
  }

  const data = parsed.data;
  const fallback = buildDeterministicPlan(data);
  const weakestTopics = getWeakestTopicKeys(data);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (payload: Record<string, unknown>) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {
          // stream closed by client
        }
      };

      try {
        emit({
          type: 'progress',
          stage: 'scoring',
          percent: 16,
          message: 'Scoring your 12 adaptive responses across all GAT topics...',
        });

        emit({
          type: 'progress',
          stage: 'patterns',
          percent: 29,
          message: 'Analyzing pacing bottlenecks and missed concepts...',
        });

        let finalPlan: {
          source: 'ai' | 'rule_based';
          summary: string;
          priorities: string[];
          days: Array<{ day: string; focus: string; task: string }>;
        } = fallback;

        if (process.env.OPENROUTER_API_KEY) {
          emit({
            type: 'progress',
            stage: 'connecting',
            percent: 40,
            message: 'Connecting to Alawi AI coach...',
          });

          const compactStats = {
            level: data.overallLevel,
            q: `${data.quantCorrect}/${data.quantTotal}`,
            v: `${data.verbalCorrect}/${data.verbalTotal}`,
            avgSec: data.avgSeconds,
            weak: weakestTopics,
            topics: data.topicStats.map((t) => ({
              t: t.topic,
              ok: `${t.correct}/${t.total}`,
              s: t.avgSeconds,
            })),
          };

          const promptMessages = [
            {
              role: 'system',
              content:
                'You are a concise Saudi Qiyas GAT coach. Return ONLY raw JSON (no markdown fences, no em dashes) with keys: "summary" (1-2 short plain sentences citing exact scores), "priorities" (array of 3 concise actionable strings), "days" (array of 7 objects: {"day":"Day 1","focus":"short title","task":"1 concise sentence"}). Use only the provided stats.',
            },
            {
              role: 'user',
              content: JSON.stringify(compactStats),
            },
          ];

          try {
            let raw = '';
            let lastEmitAt = 0;
            let lastMsg = 'Generating your diagnostic analysis...';

            for await (const event of streamTutor(
              process.env.OPENROUTER_API_KEY,
              promptMessages,
              request.signal,
              FAST_DIAGNOSTIC_LIMITS
            )) {
              if (event.type === 'reset') {
                raw = '';
                emit({
                  type: 'progress',
                  stage: 'streaming',
                  percent: 44,
                  message: 'Switching to a faster AI lane...',
                });
                continue;
              }
              if (event.type === 'delta') {
                raw += event.text;
                const now = Date.now();
                if (now - lastEmitAt >= 280) {
                  lastEmitAt = now;
                  const ratio = Math.min(raw.length / 950, 1);
                  const percent = Math.round(44 + ratio * 44);
                  let msg = 'Drafting your personalized score diagnosis...';
                  if (raw.includes('"days"')) {
                    msg = 'Building your 7-day personalized schedule...';
                  } else if (raw.includes('"priorities"')) {
                    msg = 'Ranking your top 3 study priorities...';
                  } else if (raw.includes('"summary"')) {
                    msg = 'Writing your strengths and gaps summary...';
                  }
                  if (msg !== lastMsg || ratio > 0.05) {
                    lastMsg = msg;
                    emit({
                      type: 'progress',
                      stage: 'streaming',
                      percent,
                      message: msg,
                    });
                  }
                }
              }
            }

            const jsonMatch = raw.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const aiPlan = JSON.parse(jsonMatch[0]);
              if (
                typeof aiPlan.summary === 'string' &&
                Array.isArray(aiPlan.priorities) &&
                Array.isArray(aiPlan.days) &&
                aiPlan.days.length >= 5
              ) {
                finalPlan = {
                  source: 'ai',
                  summary: cleanText(aiPlan.summary, fallback.summary),
                  priorities: aiPlan.priorities
                    .slice(0, 3)
                    .map((p: unknown) => cleanText(p)),
                  days: aiPlan.days.slice(0, 7).map((d: Record<string, unknown>, i: number) => ({
                    day: cleanText(d.day, `Day ${i + 1}`),
                    focus: cleanText(d.focus, 'Practice'),
                    task: cleanText(d.task, 'Review missed items.'),
                  })),
                };
              }
            }
          } catch {
            // Fall back cleanly to score-driven plan
          }
        }

        emit({
          type: 'progress',
          stage: 'saving',
          percent: 94,
          message: 'Saving your diagnostic report to your account...',
        });

        let savedSession: Record<string, unknown> | null = null;
        if (supabase && userId) {
          const totalQuestions = data.quantTotal + data.verbalTotal;
          const totalCorrect = data.quantCorrect + data.verbalCorrect;
          const { data: inserted } = await supabase
            .from('diagnostic_sessions')
            .insert({
              user_id: userId,
              overall_level: data.overallLevel,
              total_correct: totalCorrect,
              total_questions: Math.max(totalQuestions, 1),
              quant_correct: data.quantCorrect,
              quant_total: data.quantTotal,
              verbal_correct: data.verbalCorrect,
              verbal_total: data.verbalTotal,
              avg_seconds: data.avgSeconds,
              weakest_topics: weakestTopics,
              topic_stats: data.topicStats,
              records: data.records || [],
              plan: finalPlan,
              plan_source: finalPlan.source,
            })
            .select(
              'id, overall_level, total_correct, total_questions, quant_correct, quant_total, verbal_correct, verbal_total, avg_seconds, weakest_topics, topic_stats, records, plan, plan_source, created_at'
            )
            .single();

          if (inserted) savedSession = inserted;
        }

        emit({
          type: 'complete',
          percent: 100,
          message: 'Your diagnostic report is ready!',
          plan: finalPlan,
          session: savedSession,
        });
      } catch {
        emit({
          type: 'complete',
          percent: 100,
          message: 'Report ready.',
          plan: fallback,
          session: null,
        });
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
