import { createClient } from '@supabase/supabase-js';

export const BOOTSTRAP_ADMIN_EMAIL = 'enablersexpertryk@gmail.com';
export const SUPABASE_STORAGE_BUCKET = 'earles-assets';

/**
 * Converts a Supabase Dashboard URL (e.g. https://supabase.com/dashboard/project/<ref>/settings/general)
 * into the real API endpoint (https://<ref>.supabase.co), and trims trailing paths/slashes.
 */
function normalizeSupabaseUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const dashboardMatch = trimmed.match(/supabase\.com\/(?:dashboard\/)?project\/([a-z0-9]+)/i);
  if (dashboardMatch?.[1]) {
    return `https://${dashboardMatch[1].toLowerCase()}.supabase.co`;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.origin;
  } catch {
    return trimmed.replace(/\/+$/, '');
  }
}

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseUrl = normalizeSupabaseUrl(rawSupabaseUrl);
const supabaseKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are missing. Add them in .env.local.'
  );
} else if (rawSupabaseUrl !== supabaseUrl) {
  console.info(`Normalized Supabase URL to API endpoint: ${supabaseUrl}`);
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export function formatSupabaseError(error: unknown, context: string): string {
  const err = error as { message?: string; code?: string; details?: string } | null;
  const msg = err?.message || 'Unexpected Supabase error';
  const code = err?.code || '';
  if (code === '42P01' || msg.includes('does not exist') || msg.includes('Could not find the table')) {
    return `Database table missing for ${context}. Please run supabase/schema.sql in your Supabase SQL Editor first.`;
  }
  if (code === '42501' || msg.toLowerCase().includes('permission denied')) {
    return `Permission denied for table ${context}. Run the updated GRANT + RLS SQL from supabase/schema.sql in your Supabase SQL Editor (and make sure you are signed in as Super Admin: ${BOOTSTRAP_ADMIN_EMAIL}).`;
  }
  return msg;
}
