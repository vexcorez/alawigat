import { cookies } from 'next/headers';
import { z } from 'zod';
import { askTutor } from '@/lib/alawi-ai';
import { createClient as createServerSupabase } from '@/utils/supabase/server';

export const maxDuration = 60;

const topicStatSchema = z.object({
  topic: z.string().max(120),
  category: z.enum(['quantitative', 'verbal']),
  correct: z.number().int().min(0).max(50),
  total: z.number().int().min(0).max(50),
  avgSeconds: z.number().min(0).max(3600),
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
});

function buildDeterministicPlan(data: z.infer<typeof inputSchema>) {
  const weakTopics = [...data.topicStats]
    .filter((t) => t.total > 0)
    .sort((a, b) => a.correct / a.total - b.correct / b.total)
    .slice(0, 3)
    .map((t) => t.topic.replace(/_/g, ' '));

  const primary = weakTopics[0] || 'geometry';
  const secondary = weakTopics[1] || 'algebra';
  const tertiary = weakTopics[2] || 'analogy';
  const paceNote =
    data.avgSeconds > 60
      ? `Your pace averaged ${Math.round(data.avgSeconds)}s/question - aim to trim that under 60s using 15-second shortcuts.`
      : `Your pace averaged ${Math.round(data.avgSeconds)}s/question - strong speed; lock in accuracy next.`;

  return {
    source: 'rule_based' as const,
    summary: `Diagnosed at **${data.overallLevel}** (${data.quantCorrect}/${data.quantTotal} Quant, ${data.verbalCorrect}/${data.verbalTotal} Verbal). ${paceNote}`,
    priorities: [
      `Review **${primary}** lessons and complete the interactive lab.`,
      `Drill 10 timed questions in **${secondary}** focusing on shortcuts.`,
      `Practice **${tertiary}** with strict elimination (eye icon) to cut trap errors.`,
    ],
    days: [
      { day: 'Day 1', focus: `Learn ${primary}`, task: 'Finish the lesson, use the interactive lab, and pass the Quick Check.' },
      { day: 'Day 2', focus: `Drill ${primary}`, task: 'Solve 12 practice questions targeting under 60s each.' },
      { day: 'Day 3', focus: `Build ${secondary}`, task: 'Study shortcut rules and review any missed questions in Practice.' },
      { day: 'Day 4', focus: `Sharpen ${tertiary}`, task: 'Complete 15 targeted drills; ask Study Tutor for traps you miss.' },
      { day: 'Day 5', focus: 'Half-Speed Mock', task: 'Run a timed 11 Quant + 13 Verbal mock exam in the Mock Center.' },
      { day: 'Day 6', focus: 'Mistake Sweep', task: 'Redo every missed question from your Mock Exam without hints.' },
      { day: 'Day 7', focus: 'Re-Diagnostic', task: 'Retake the 12-question adaptive diagnostic to verify your jump.' },
    ],
  };
}

export async function POST(request: Request) {
  const hasSupabaseEnv = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
  if (hasSupabaseEnv) {
    try {
      const cookieStore = await cookies();
      const supabase = createServerSupabase(cookieStore);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return Response.json({ error: 'Please sign in first.' }, { status: 401 });
      }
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

  const fallback = buildDeterministicPlan(parsed.data);

  if (!process.env.OPENROUTER_API_KEY) {
    return Response.json({ plan: fallback });
  }

  try {
    const promptMessages = [
      {
        role: 'system',
        content:
          'You are a GAT study coach. Given real adaptive diagnostic JSON metrics, return ONLY valid JSON with keys: "summary" (1-2 sentences, plain English, no fluff), "priorities" (array of 3 concise actionable strings), and "days" (array of 7 objects each with "day" like "Day 1", "focus" short title, and "task" 1 concise sentence). Base everything strictly on the supplied stats; never invent scores.',
      },
      {
        role: 'user',
        content: JSON.stringify(parsed.data),
      },
    ];
    const raw = await askTutor(process.env.OPENROUTER_API_KEY, promptMessages, request.signal);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return Response.json({ plan: fallback });
    const aiPlan = JSON.parse(jsonMatch[0]);
    if (
      typeof aiPlan.summary === 'string' &&
      Array.isArray(aiPlan.priorities) &&
      Array.isArray(aiPlan.days) &&
      aiPlan.days.length >= 5
    ) {
      return Response.json({
        plan: {
          source: 'ai',
          summary: aiPlan.summary,
          priorities: aiPlan.priorities.slice(0, 3).map(String),
          days: aiPlan.days.slice(0, 7).map((d: any, i: number) => ({
            day: String(d.day || `Day ${i + 1}`),
            focus: String(d.focus || 'Practice'),
            task: String(d.task || 'Review missed items.'),
          })),
        },
      });
    }
    return Response.json({ plan: fallback });
  } catch {
    return Response.json({ plan: fallback });
  }
}
