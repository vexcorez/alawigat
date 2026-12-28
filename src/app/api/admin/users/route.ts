import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

async function adminClient(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { error: 'Database unconfigured.', status: 503 } as const;
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return { error: 'Please sign in to view student statistics.', status: 401 } as const;
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: { user }, error } = await client.auth.getUser(token);
  if (error || !user) return { error: 'Your session expired. Please sign in again.', status: 401 } as const;
  const { data: profile } = await client.from('profiles').select('is_admin').eq('id', user.id).single();
  if (!profile?.is_admin) return { error: 'Administrator access required.', status: 403 } as const;
  return { client } as const;
}

export async function GET(request: NextRequest) {
  try {
    const auth = await adminClient(request);
    if (!auth.client) return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
    const { data, error } = await auth.client.rpc('admin_student_statistics');
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, users: data || [], totalCount: data?.length || 0 }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ success: false, error: 'Unable to load student statistics.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await adminClient(request);
    if (!auth.client) return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
    const { userId, isAdmin } = await request.json();
    if (typeof userId !== 'string' || typeof isAdmin !== 'boolean') return NextResponse.json({ success: false, error: 'A user and admin status are required.' }, { status: 400 });
    const { error } = await auth.client.from('profiles').update({ is_admin: isAdmin, updated_at: new Date().toISOString() }).eq('id', userId);
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, error: 'Unable to update user role.' }, { status: 500 });
  }
}
