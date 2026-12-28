import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { GATQuestion } from '@/types/gat';
import {
  getQuestionExplanationSteps,
  getQuestionShortcut,
  cleanQuestionText,
  normalizeFigure,
} from '@/lib/questionUtils';

function mapDifficultyForDb(rawDiff?: string): string {
  if (!rawDiff) return 'target';
  const d = String(rawDiff).toLowerCase().trim();
  if (d === 'foundation' || d === 'easy' || d === 'beginner' || d === 'benchmark' || d === 'basics') {
    return 'benchmark';
  }
  if (d === 'advanced' || d === 'hard' || d === 'elite') {
    return 'elite';
  }
  return 'target';
}

function mapDifficultyForApp(rawDiff?: string): 'foundation' | 'target' | 'advanced' {
  if (!rawDiff) return 'target';
  const d = String(rawDiff).toLowerCase().trim();
  if (d === 'benchmark' || d === 'foundation' || d === 'easy' || d === 'basics') {
    return 'foundation';
  }
  if (d === 'elite' || d === 'advanced' || d === 'hard') {
    return 'advanced';
  }
  return 'target';
}

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          success: false,
          source: 'local_fallback',
          message: 'Supabase credentials not configured in environment.',
          data: [],
        },
        { status: 200 }
      );
    }

    // Paginate in 1,000-row chunks so PostgREST's default 1000-row cap never truncates the bank
    const PAGE_SIZE = 1000;
    const allRows: any[] = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      const { data: chunk, error } = await supabase
        .from('questions')
        .select('*')
        .order('created_at', { ascending: false })
        .range(from, from + PAGE_SIZE - 1);

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      if (!chunk || chunk.length === 0) break;
      allRows.push(...chunk);
      if (chunk.length < PAGE_SIZE) break;
    }

    const data = allRows;

    const formattedQuestions = (data || []).map((row: any) => {
      const steps = getQuestionExplanationSteps(row);
      const shortcut = getQuestionShortcut(row) || cleanQuestionText(row.shortcut_rule || '');
      const prompt = cleanQuestionText(row.prompt || '');
      const topic = row.topic || 'algebra';
      const figure = normalizeFigure(row.figure, prompt, topic);
      const options = Array.isArray(row.options)
        ? row.options.map((opt: any) =>
            typeof opt === 'string'
              ? { id: 'A', text: cleanQuestionText(opt) }
              : { ...opt, text: cleanQuestionText(opt?.text || '') }
          )
        : [];

      return {
        id: row.id,
        type:
          row.type === 'quantitative_comparison' || row.type === 'comparison'
            ? 'comparison'
            : 'multiple_choice',
        category: String(row.category || 'quantitative').toLowerCase() === 'verbal' ? 'verbal' : 'quantitative',
        topic,
        difficulty: mapDifficultyForApp(row.difficulty),
        prompt,
        context: prompt,
        readingPassage: row.reading_passage ? cleanQuestionText(row.reading_passage) : undefined,
        columnA: cleanQuestionText(row.comparison_quantities?.columnA || ''),
        columnB: cleanQuestionText(row.comparison_quantities?.columnB || ''),
        options,
        correctOption: String(row.correct_option || 'A').toUpperCase().trim().slice(0, 1) || 'A',
        shortcutRule: shortcut,
        speedShortcut: shortcut,
        derivationSteps: steps,
        explanationSteps: steps,
        comparisonQuantities: row.comparison_quantities,
        figure,
      };
    }) as unknown as GATQuestion[];

    return NextResponse.json({
      success: true,
      source: 'supabase_cloud',
      count: formattedQuestions.length,
      data: formattedQuestions,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || undefined;
    const supabase = getSupabaseServerClient(authHeader);
    if (!supabase) {
      return NextResponse.json(
        {
          success: false,
          message: 'Supabase server client not configured. Check NEXT_PUBLIC_SUPABASE_URL.',
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const rawQuestions: GATQuestion[] = Array.isArray(body)
      ? body
      : Array.isArray(body?.questions)
      ? body.questions
      : [body];

    const validRows = [];
    for (const q of rawQuestions) {
      if (!q || typeof q !== 'object') continue;
      if (!q.id || !q.type || !q.category) continue;

      const qAny = q as any;
      const qType = String(q.type || '');
      // Normalize type: both 'comparison' and 'quantitative_comparison' mapped safely to 'quantitative_comparison'
      const dbType =
        qType === 'comparison' || qType === 'quantitative_comparison'
          ? 'quantitative_comparison'
          : 'multiple_choice';

      const steps = getQuestionExplanationSteps(qAny);
      const shortcut = getQuestionShortcut(qAny);

      const category =
        String(q.category || 'quantitative').toLowerCase().trim() === 'verbal'
          ? 'verbal'
          : 'quantitative';

      const promptText = cleanQuestionText(qAny.prompt || qAny.context || '');
      const topicName = q.topic || (category === 'verbal' ? 'sentence_completion' : 'algebra');
      const figureObj = normalizeFigure(qAny.figure, promptText, topicName);
      const cleanedOptions = Array.isArray(q.options)
        ? q.options.map((opt: any, idx: number) => {
            const defaultId = ['A', 'B', 'C', 'D'][idx] || 'A';
            if (typeof opt === 'string') {
              return { id: defaultId, text: cleanQuestionText(opt) };
            }
            return {
              id: opt.id || defaultId,
              text: cleanQuestionText(opt.text || opt.value || ''),
            };
          })
        : [];

      validRows.push({
        id: String(q.id).trim(),
        type: dbType,
        category,
        topic: topicName,
        difficulty: mapDifficultyForDb(q.difficulty),
        prompt: promptText,
        reading_passage: qAny.readingPassage || qAny.reading_passage || null,
        options: cleanedOptions,
        correct_option: String(q.correctOption || qAny.correct_option || 'A').toUpperCase().trim().slice(0, 1) || 'A',
        shortcut_rule: shortcut || null,
        derivation_steps: steps,
        figure: figureObj || null,
        comparison_quantities: qAny.comparisonQuantities || null,
        updated_at: new Date().toISOString(),
      });
    }

    if (validRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid questions found in payload.' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('questions')
      .upsert(validRows, { onConflict: 'id' })
      .select('id');

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      syncedCount: validRows.length,
      message: `Successfully synced ${validRows.length} question(s) to Supabase Cloud!`,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
