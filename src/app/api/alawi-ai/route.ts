import { cookies } from 'next/headers';
import { z } from 'zod';
import { askTutor, streamTutor } from '@/lib/alawi-ai';
import { createClient as createServerSupabase } from '@/utils/supabase/server';
import {
  buildPracticeTutorSystemPrompt,
  checkAiRateLimit,
  containsInternalLeak,
  inspectStudentPrompt,
  SAFE_LEAK_FALLBACK,
  wrapUntrustedStudentMessage,
} from '@/lib/ai-guardrails';
import { loadStudentProfileContext, retrieveCurriculumContext } from '@/lib/rag/curriculumRag';

export const maxDuration = 90;

const schema = z.object({
  question: z.object({
    id: z.string().max(200),
    type: z.enum(['multiple_choice', 'comparison']),
    category: z.enum(['quantitative', 'verbal']).optional(),
    topic: z.string().max(120).optional(),
    prompt: z.string().max(12000).optional(),
    context: z.string().max(12000).optional(),
    readingPassage: z.string().max(20000).optional(),
    columnA: z.string().max(2000).optional(),
    columnB: z.string().max(2000).optional(),
    options: z
      .array(z.object({ id: z.enum(['A', 'B', 'C', 'D']), text: z.string().max(4000) }))
      .max(4)
      .optional(),
    correctOption: z.enum(['A', 'B', 'C', 'D']),
    speedShortcut: z.string().max(4000).optional(),
    shortcutRule: z.string().max(4000).optional(),
    explanationSteps: z.array(z.string().max(4000)).max(30).optional(),
    explanation: z.union([z.string().max(12000), z.array(z.string().max(4000)).max(30)]).optional(),
    figure: z.unknown().optional(),
  }),
  selectedOption: z.enum(['A', 'B', 'C', 'D']).nullable(),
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

  const rateKey = `practice:${userId || request.headers.get('x-forwarded-for') || 'anon'}`;
  const rate = checkAiRateLimit(rateKey, 30, 600_000);
  if (!rate.allowed) {
    return Response.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSec}s before asking again.` },
      { status: 429 }
    );
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return Response.json(
      { error: 'Alawi AI needs an OPENROUTER_API_KEY in .env.local to reply.' },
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
      { error: 'Please send a valid question and message.' },
      { status: 400 }
    );
  }

  const { question, selectedOption, messages } = input.data;
  const wantsStream = Boolean(request.headers.get('accept')?.includes('application/x-ndjson'));
  const latestUserText = messages.at(-1)!.content;

  // Layer 1: Pre-LLM prompt injection, extraction & off-topic firewall
  const guard = inspectStudentPrompt(latestUserText);
  if (guard.blocked && guard.refusal) {
    return immediateRefusalResponse(guard.refusal, wantsStream);
  }

  // Ground practice replies with curriculum RAG + authenticated student profile
  const ragContextBlock = retrieveCurriculumContext({
    query: `${question.topic || ''} ${question.prompt || ''} ${latestUserText}`,
    activeTopic: question.topic,
    maxChars: 2400,
  });
  const studentProfileBlock = await loadStudentProfileContext(supabase, userId);

  const systemPrompt = buildPracticeTutorSystemPrompt({
    studentProfileBlock,
    practiceContextJson: JSON.stringify({ question, selectedOption }),
    ragContextBlock,
  });

  // Layer 2: Wrap untrusted student input inside XML boundary
  const tutorMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) =>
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
