import { getSupabaseBrowserClient, isSupabaseConfigured } from './client';
import type { User, Session, AuthError } from '@supabase/supabase-js';

export interface UserProfile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  email_verified: boolean;
  target_score: number;
  exam_date: string | null;
  daily_goal_minutes: number;
  is_admin: boolean;
}

export interface SignUpResult {
  success: boolean;
  user: User | null;
  session: Session | null;
  requiresEmailVerification: boolean;
  error?: string;
}

export interface SignInResult {
  success: boolean;
  user: User | null;
  session: Session | null;
  error?: string;
}

/**
 * Sign up a new student account using Supabase Auth
 */
export async function signUpUser(params: {
  email: string;
  password: string;
  fullName: string;
  targetScore?: number;
}): Promise<SignUpResult> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase || !isSupabaseConfigured) {
    // Graceful offline/local simulation fallback when Supabase keys are not yet set
    return {
      success: true,
      user: {
        id: 'local-mock-user',
        email: params.email,
        user_metadata: { full_name: params.fullName },
        app_metadata: {},
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as unknown as User,
      session: {
        access_token: 'local-mock-token',
        refresh_token: 'local-mock-refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: {} as User,
      } as Session,
      requiresEmailVerification: false,
    };
  }

  try {
    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/auth/callback`
        : undefined;

    const { data, error } = await supabase.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
          target_score: params.targetScore || 95,
        },
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      return {
        success: false,
        user: null,
        session: null,
        requiresEmailVerification: false,
        error: error.message,
      };
    }

    // Attempt immediate direct sign in if no session was returned
    let session = data.session;
    let user = data.user;
    if (!session && params.password) {
      try {
        const directSignIn = await supabase.auth.signInWithPassword({
          email: params.email.trim(),
          password: params.password,
        });
        if (directSignIn.data.session) {
          session = directSignIn.data.session;
          user = directSignIn.data.user;
        }
      } catch {}
    }

    return {
      success: true,
      user,
      session,
      requiresEmailVerification: false,
    };
  } catch (err: any) {
    return {
      success: false,
      user: null,
      session: null,
      requiresEmailVerification: false,
      error: err?.message || 'Failed to create account. Please try again.',
    };
  }
}

/**
 * Log in an existing user with email and password
 */
export async function signInUser(params: {
  email: string;
  password: string;
}): Promise<SignInResult> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase || !isSupabaseConfigured) {
    return {
      success: true,
      user: {
        id: 'local-mock-user',
        email: params.email,
        app_metadata: {},
        user_metadata: { full_name: 'GAT Scholar' },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as unknown as User,
      session: {
        access_token: 'local-mock-token',
        refresh_token: 'local-mock-refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: {} as User,
      } as Session,
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: params.email.trim(),
      password: params.password,
    });

    if (error) {
      return {
        success: false,
        user: null,
        session: null,
        error: error.message,
      };
    }

    return {
      success: true,
      user: data.user,
      session: data.session,
    };
  } catch (err: any) {
    return {
      success: false,
      user: null,
      session: null,
      error: err?.message || 'Login failed. Please check your credentials.',
    };
  }
}

/**
 * Verify student's 6-digit email confirmation code (OTP)
 */
export async function verifyEmailOtp(params: {
  email: string;
  token: string;
}): Promise<SignInResult> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase || !isSupabaseConfigured) {
    // Graceful offline/local simulation
    const trimmed = params.token.trim();
    if (!trimmed || trimmed.length < 4) {
      return {
        success: false,
        user: null,
        session: null,
        error: 'Please enter a valid 6-digit verification code.',
      };
    }
    return {
      success: true,
      user: {
        id: 'local-mock-user',
        email: params.email,
        email_confirmed_at: new Date().toISOString(),
        user_metadata: { full_name: 'GAT Scholar' },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as unknown as User,
      session: {
        access_token: 'local-mock-token',
        refresh_token: 'local-mock-refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: {} as User,
      } as Session,
    };
  }

  try {
    // Attempt standard signup verification with the token
    const { data, error } = await supabase.auth.verifyOtp({
      email: params.email.trim(),
      token: params.token.trim(),
      type: 'signup',
    });

    if (error) {
      // Fallback: try type 'email'
      const retry = await supabase.auth.verifyOtp({
        email: params.email.trim(),
        token: params.token.trim(),
        type: 'email',
      });

      if (retry.error) {
        return {
          success: false,
          user: null,
          session: null,
          error: retry.error.message || 'Invalid or expired verification code.',
        };
      }

      return {
        success: true,
        user: retry.data.user,
        session: retry.data.session,
      };
    }

    return {
      success: true,
      user: data.user,
      session: data.session,
    };
  } catch (err: any) {
    return {
      success: false,
      user: null,
      session: null,
      error: err?.message || 'Failed to verify code. Please try again.',
    };
  }
}

/**
 * Sign in or sign up using third-party OAuth providers (Google, Discord)
 */
export async function signInWithOAuth(provider: 'google' | 'discord'): Promise<{ success: boolean; url?: string; error?: string }> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase || !isSupabaseConfigured) {
    // Offline / Demo fallback: immediately route to onboarding
    if (typeof window !== 'undefined') {
      window.location.href = '/onboarding?demo=oauth';
    }
    return { success: true, url: '/onboarding' };
  }

  try {
    const redirectTo = typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback`
      : undefined;

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (data.url && typeof window !== 'undefined') {
      window.location.href = data.url;
    }

    return { success: true, url: data.url };
  } catch (err: any) {
    return { success: false, error: err?.message || `Failed to initiate ${provider} authentication.` };
  }
}

/**
 * Resend verification email to the user
 */
export async function resendVerificationEmail(email: string): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseBrowserClient();

  if (!supabase || !isSupabaseConfigured) {
    // In mock mode, simulate immediate success
    return { success: true };
  }

  try {
    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/auth/callback`
        : undefined;

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to resend confirmation email.' };
  }
}

/**
 * Sign out current user
 */
export async function signOutUser(): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || !isSupabaseConfigured) {
    return { success: true };
  }

  try {
    const { error } = await supabase.auth.signOut();
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to sign out.' };
  }
}

/**
 * Fetch current authenticated user profile from Supabase
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || !isSupabaseConfigured) return null;

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return data as UserProfile;
  } catch {
    return null;
  }
}

/**
 * Update user profile preferences (target score, exam date, etc.)
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || !isSupabaseConfigured) return { success: true };

  try {
    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update profile.' };
  }
}
