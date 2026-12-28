import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { LessonArticle } from '@/context/LessonStore';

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

    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      source: 'supabase_cloud',
      count: data?.length || 0,
      data: data || [],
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
    const rawLessons: LessonArticle[] = Array.isArray(body)
      ? body
      : Array.isArray(body?.lessons)
      ? body.lessons
      : [body];

    const validRows = [];
    for (const l of rawLessons) {
      if (!l || typeof l !== 'object') continue;
      if (!l.id || !l.title || !l.category) continue;

      validRows.push({
        id: String(l.id).trim(),
        title: l.title,
        category: l.category,
        chapter: (l as any).chapter || 'Core Foundations',
        reading_time: l.readingTime || '5 Min Read',
        summary: l.summary || '',
        content_sections: l.contentSections || [],
        interactive_check: l.interactiveCheck || {},
        updated_at: new Date().toISOString(),
      });
    }

    if (validRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid lessons found in payload.' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('lessons')
      .upsert(validRows, { onConflict: 'id' })
      .select('id');

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      syncedCount: validRows.length,
      message: `Successfully synced ${validRows.length} lesson(s) to Supabase Cloud!`,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
