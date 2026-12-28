import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

export function getSupabaseServerClient(authToken?: string): SupabaseClient | null {
  if (!supabaseUrl) {
    return null;
  }

  // 1. If service role key is provided, use it (highest privilege, bypasses RLS by default)
  if (serviceRoleKey) {
    return createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  // 2. Otherwise use anon/publishable key, attaching user auth token if present
  if (!anonKey) {
    return null;
  }

  const clientOptions: any = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  };

  if (authToken) {
    const cleanToken = authToken.replace(/^Bearer\s+/i, '').trim();
    if (cleanToken) {
      clientOptions.global = {
        headers: {
          Authorization: `Bearer ${cleanToken}`,
        },
      };
    }
  }

  return createClient(supabaseUrl, anonKey, clientOptions);
}

export const isServerSupabaseConfigured = Boolean(supabaseUrl && (serviceRoleKey || anonKey));
