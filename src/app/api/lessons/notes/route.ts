import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const lessonId = searchParams.get('lessonId');

    if (!lessonId) {
      return NextResponse.json({ success: false, error: 'lessonId is required' }, { status: 400 });
    }

    const authHeader = req.headers.get('authorization') || undefined;
    const supabase = getSupabaseServerClient(authHeader);
    if (!supabase) {
      return NextResponse.json({ success: false, source: 'local_only', notes: null }, { status: 200 });
    }

    const token = authHeader?.replace(/^Bearer\s+/i, '');

    let userId: string | null = null;
    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id || null;
    }

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from('student_lesson_notes')
      .select('*')
      .eq('user_id', userId)
      .eq('lesson_id', lessonId)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      notes: data || null,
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
        { success: false, message: 'Supabase server not configured' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const { lessonId, notesText = '', highlights = [] } = body;

    if (!lessonId) {
      return NextResponse.json({ success: false, error: 'lessonId is required' }, { status: 400 });
    }

    const token = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : null;

    let userId: string | null = null;
    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id || null;
    }

    if (!userId) {
      return NextResponse.json({
        success: false,
        error: 'Authentication required to persist notes to cloud database.',
      }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('student_lesson_notes')
      .upsert(
        {
          user_id: userId,
          lesson_id: lessonId,
          notes_text: notesText,
          highlights,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Lesson notes saved successfully',
      data,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
