import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Supabase Auth Callback Handler
 * Handles the redirect from confirmation emails (PKCE email verification)
 * Exchanges authorization code for an active session.
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const tokenHash = requestUrl.searchParams.get('token_hash');
  const type = (requestUrl.searchParams.get('type') as any) || 'signup';
  const next = requestUrl.searchParams.get('next') || '/onboarding';
  const origin = requestUrl.origin;

  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      // 1. Email confirmation link with token_hash
      if (tokenHash) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: type === 'recovery' ? 'recovery' : type === 'invite' ? 'invite' : type === 'email_change' ? 'email_change' : 'signup',
        });
        if (!error) {
          return NextResponse.redirect(`${origin}${next}?verified=true`);
        }
        console.error('Supabase token_hash verification error:', error.message);
      }

      // 2. PKCE authorization code or OAuth redirect (Google / Discord)
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
          return NextResponse.redirect(`${origin}${next}?verified=true`);
        }
        console.error('Supabase code exchange error:', error.message);
      }
    } catch (err: any) {
      console.error('Auth callback exception:', err);
    }
  }

  // If no valid verification was processed, redirect back to login with friendly message
  return NextResponse.redirect(`${origin}/login?error=verification_failed`);
}
