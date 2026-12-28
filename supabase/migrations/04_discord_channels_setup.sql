-- ==============================================================================
-- AlawiGAT — Migration 04: Discord Bot Integration, Channels & Custom Messages
-- Description: Channel preloading, custom message safety drafts, and RLS policies
-- ==============================================================================

-- 1. Discord Webhook Broadcast Logs Table
CREATE TABLE IF NOT EXISTS public.discord_broadcasts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  question_id TEXT REFERENCES public.questions(id) ON DELETE SET NULL,
  broadcast_type TEXT DEFAULT 'daily_question',
  discord_channel TEXT,
  message_id TEXT,
  payload_summary TEXT,
  status TEXT DEFAULT 'success' CHECK (status IN ('success', 'failed')),
  sent_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

ALTER TABLE public.discord_broadcasts DROP CONSTRAINT IF EXISTS discord_broadcasts_broadcast_type_check;
ALTER TABLE public.discord_broadcasts ADD CONSTRAINT discord_broadcasts_broadcast_type_check
  CHECK (broadcast_type IN ('daily_question', 'custom_question', 'announcement', 'leaderboard', 'test_ping', 'custom_message'));

-- 2. Discord Channels & Preload Configuration Table
CREATE TABLE IF NOT EXISTS public.discord_channels (
  id TEXT PRIMARY KEY, -- 'qotd', 'announcements', 'top_scorers'
  channel_name TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  description TEXT,
  is_preloaded BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  requires_safety_confirm BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 3. Discord Custom Messages & Safety Drafts Table
CREATE TABLE IF NOT EXISTS public.discord_custom_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  channel_id TEXT NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  safety_confirmed BOOLEAN NOT NULL DEFAULT false,
  status TEXT DEFAULT 'sent' CHECK (status IN ('draft', 'sent', 'archived')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  sent_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_custom_messages_status ON public.discord_custom_messages(status);
CREATE INDEX IF NOT EXISTS idx_custom_messages_channel ON public.discord_custom_messages(channel_id);

-- 4. Enable RLS
ALTER TABLE public.discord_broadcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discord_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discord_custom_messages ENABLE ROW LEVEL SECURITY;

-- 5. Idempotent Policies
DROP POLICY IF EXISTS "Discord channels are viewable by all authenticated and anonymous users" ON public.discord_channels;
DROP POLICY IF EXISTS "Admins or Service Role can manage discord channels" ON public.discord_channels;
DROP POLICY IF EXISTS "Admins or Service Role can manage custom messages" ON public.discord_custom_messages;
DROP POLICY IF EXISTS "Admins can view and trigger discord broadcasts" ON public.discord_broadcasts;

CREATE POLICY "Discord channels are viewable by all users" 
  ON public.discord_channels FOR SELECT 
  USING (true);

CREATE POLICY "Admins or Service Role can manage discord channels" 
  ON public.discord_channels FOR ALL 
  USING (public.is_admin());

CREATE POLICY "Admins or Service Role can manage custom messages" 
  ON public.discord_custom_messages FOR ALL 
  USING (public.is_admin());

CREATE POLICY "Admins or Service Role can manage discord broadcasts" 
  ON public.discord_broadcasts FOR ALL 
  USING (public.is_admin());

-- 6. Seed / Upsert Preloaded Channels
INSERT INTO public.discord_channels (id, channel_name, channel_id, description, is_preloaded, is_active, requires_safety_confirm)
VALUES
  ('qotd', 'Question of the Day', '1557784291516092517', 'Daily GAT practice question broadcast channel', true, true, false),
  ('announcements', 'Official Announcements', '1557802088350752898', 'Platform updates, curriculum drops & CBT notices', true, true, false),
  ('top_scorers', 'Top Scorers Leaderboard', '1557804813176017007', 'Student accuracy leaders & high score alerts (Manual trigger only - not preloaded for safety)', false, false, true)
ON CONFLICT (id) DO UPDATE SET
  channel_name = EXCLUDED.channel_name,
  channel_id = EXCLUDED.channel_id,
  description = EXCLUDED.description,
  is_preloaded = EXCLUDED.is_preloaded,
  is_active = EXCLUDED.is_active,
  requires_safety_confirm = EXCLUDED.requires_safety_confirm,
  updated_at = TIMEZONE('utc', NOW());
