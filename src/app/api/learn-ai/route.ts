import { cookies } from 'next/headers';
import { z } from 'zod';
import { askTutor, streamTutor } from '@/lib/alawi-ai';
import { createClient as createServerSupabase } from '@/utils/supabase/server';
import {
  buildLearnTutorSystemPrompt,
  checkAiRateLimit,
  containsInternalLeak,
  inspectStudentPrompt,
  SAFE_LEAK_FALLBACK,
  wrapUntrustedStudentMessage,
} from '@/lib/ai-guardrails';
import {
  fetchMatchingBankQuestions,
  findCurriculumLesson,
  formatLessonContextBlock,
  loadStudentProfileContext,
  retrieveCurriculumContext,
} from '@/lib/rag/curriculumRag';

export const maxDuration = 90;

const schema = z.object({
  lessonId: z.string().min(1).max(160),
  chapterId: z.string().max(160).optional(),
  viewingContext: z.string().max(300).optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(4000),
      })
    )
    .min(1)
    .max(12),
});

function immediateRefusalResponse(refusal: string, wantsStream: boolean) {
  if (wantsStream) {
    const encoder = new TextEncoder();
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(JSON.stringify({ type: 'delta', text: refusal }) + '\n'));
        controller.enqueue(encoder.encode(JSON.stringify({ type: 'done', model: 'guardrail' }) + '\n'));
        controller.close();
      },
    });
    return new Response(body, {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
      },
    });
  }
  return Response.json({ answer: refusal }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const publicUrl = new URL(request.url);
  const host = request.headers.get('host');
  if (host) {
    publicUrl.port = '';
    publicUrl.host = host;
  }
  const protocol = request.headers.get('x-forwarded-proto');
  if (protocol === 'https' || protocol === 'http') publicUrl.protocol = `${protocol}:`;
  if (origin && origin !== publicUrl.origin) {
    return Response.json({ error: 'Request not allowed.' }, { status: 403 });
  }

  let supabase: ReturnType<typeof createServerSupabase> | null = null;
  let userId: string | null = null;

  const hasSupabaseEnv = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
  if (hasSupabaseEnv) {
    try {
      const cookieStore = await cookies();
      supabase = createServerSupabase(cookieStore);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return Response.json(
          { error: 'Please sign in to use Alawi AI.' },
          { status: 401 }
        );
      }
      userId = user.id;
    } catch {
      return Response.json(
        { error: 'Authentication check failed. Please sign in again.' },
        { status: 401 }
      );
    }
  }

  const rateKey = `learn:${userId || request.headers.get('x-forwarded-for') || 'anon'}`;
  const rate = checkAiRateLimit(rateKey, 30, 600_000);
  if (!rate.allowed) {
    return Response.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSec}s before asking again.` },
      { status: 429 }
    );
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return Response.json(
      { error: 'Alawi AI is temporarily unavailable (missing API configuration).' },
      { status: 503 }
    );
  }

  let input;
  try {
    const raw = await request.text();
    if (raw.length > 60000) {
      return Response.json(
        { error: 'This conversation is too long. Start a new chat.' },
        { status: 413 }
      );
    }
    input = schema.safeParse(JSON.parse(raw));
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  if (!input.success || input.data.messages.at(-1)?.role !== 'user') {
    return Response.json(
      { error: 'Please send a valid lesson ID and message.' },
      { status: 400 }
    );
  }

  const wantsStream = Boolean(request.headers.get('accept')?.includes('application/x-ndjson'));
  const latestUserText = input.data.messages.at(-1)!.content;

  // Layer 1: Pre-LLM prompt injection, extraction & off-topic firewall
  const guard = inspectStudentPrompt(latestUserText);
  if (guard.blocked && guard.refusal) {
    return immediateRefusalResponse(guard.refusal, wantsStream);
  }

  const isLabsView = input.data.lessonId === '__labs__';
  const found = isLabsView ? null : findCurriculumLesson(input.data.lessonId);
  if (!isLabsView && !found) {
    return Response.json({ error: 'Lesson not found.' }, { status: 404 });
  }

  const viewingLine = input.data.viewingContext
    ? `Currently viewing on screen: ${input.data.viewingContext}\n`
    : '';

  const currentLessonBlock = isLabsView
    ? `${viewingLine}AlawiGAT Interactive Concept Labs (12 live simulators covering divisibility, fractions, exponents, roots, algebra identities, percent change, special triangles, circle angles, clock angles, statistics shifts, verbal analogies, and verbal polarity pivots).`
    : `${viewingLine}${formatLessonContextBlock(found!.chapter, found!.lesson)}`;

  const curriculumHits = isLabsView
    ? retrieveCurriculumContext({
        query: latestUserText,
        maxChars: 2800,
      })
    : retrieveCurriculumContext({
        query: `${found!.lesson.title} ${latestUserText}`,
        activeLessonId: found!.lesson.id,
        activeTopic: found!.lesson.relatedTopic,
        maxChars: 2800,
      });

  const [studentProfileBlock, bankQuestions] = await Promise.all([
    loadStudentProfileContext(supabase, userId),
    isLabsView
      ? Promise.resolve('')
      : fetchMatchingBankQuestions(supabase, { topic: found!.lesson.relatedTopic, limit: 3 }),
  ]);

  const ragContextBlock = [
    curriculumHits,
    bankQuestions && found
      ? `Real Question Bank Samples (${found.lesson.relatedTopic}):\n${bankQuestions}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const systemPrompt = buildLearnTutorSystemPrompt({
    studentProfileBlock,
    currentLessonBlock,
    ragContextBlock,
  });

  // Layer 2: Wrap every untrusted user message inside explicit XML boundary
  const tutorMessages = [
    { role: 'system', content: systemPrompt },
    ...input.data.messages.map((m) =>
      m.role === 'user' ? { role: 'user', content: wrapUntrustedStudentMessage(m.content) } : m
    ),
  ];

  const failureMessage = (error: unknown) =>
    error instanceof Error && error.message === 'AUTH'
      ? 'Alawi AI could not connect. Please check your OpenRouter key configuration.'
      : 'Our free tutor models are busy right now. Please try again shortly.';

  if (wantsStream) {
    const disconnect = new AbortController();
    const signal = AbortSignal.any([request.signal, disconnect.signal]);
    const encoder = new TextEncoder();
    let cancelled = false;
    let accumulated = '';
    const body = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of streamTutor(
            process.env.OPENROUTER_API_KEY!,
            tutorMessages,
            signal
          )) {
            if (cancelled) break;
            if (event.type === 'reset') {
              accumulated = '';
              controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
              continue;
            }
            if (event.type === 'delta') {
              accumulated += event.text;
              // Layer 3: Output leak scrubber
              if (containsInternalLeak(accumulated)) {
                controller.enqueue(encoder.encode(JSON.stringify({ type: 'reset' }) + '\n'));
                controller.enqueue(
                  encoder.encode(JSON.stringify({ type: 'delta', text: SAFE_LEAK_FALLBACK }) + '\n')
                );
                controller.enqueue(encoder.encode(JSON.stringify({ type: 'done', model: 'guardrail' }) + '\n'));
                return;
              }
            }
            controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
          }
        } catch (error) {
          if (!cancelled && !signal.aborted) {
            controller.enqueue(
              encoder.encode(JSON.stringify({ type: 'error', error: failureMessage(error) }) + '\n')
            );
          }
        } finally {
          if (!cancelled) controller.close();
        }
      },
      cancel() {
        cancelled = true;
        disconnect.abort();
      },
    });
    return new Response(body, {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no',
      },
    });
  }

  try {
    const rawAnswer = await askTutor(
      process.env.OPENROUTER_API_KEY,
      tutorMessages,
      request.signal
    );
    const answer = containsInternalLeak(rawAnswer) ? SAFE_LEAK_FALLBACK : rawAnswer;
    return Response.json({ answer }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return Response.json({ error: failureMessage(error) }, { status: 503 });
  }
}
