import { NextRequest, NextResponse } from 'next/server';
import { mockQuestions as defaultQuestions } from '@/data/mockQuestions';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import {
  buildDiscordQuestionEmbed,
  buildDiscordAnnouncementEmbed,
  buildDiscordLeaderboardEmbed,
  buildDiscordTestPingEmbed,
  buildDiscordCustomMessageEmbed,
  sendDiscordBroadcast,
  DISCORD_PRELOADED_CHANNELS,
} from '@/lib/discord/webhook';
import type { GATQuestion } from '@/types/gat';

export async function GET() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('discord_broadcasts')
        .select('*')
        .order('sent_at', { ascending: false })
        .limit(20);

      if (!error && Array.isArray(data)) {
        return NextResponse.json({
          success: true,
          broadcasts: data,
          channels: {
            qotd: DISCORD_PRELOADED_CHANNELS.QOTD,
            announcements: DISCORD_PRELOADED_CHANNELS.ANNOUNCEMENTS,
            top_scorers: DISCORD_PRELOADED_CHANNELS.TOP_SCORERS, // Stored but not preloaded active by default
          },
        });
      }
    } catch {
      // Fallback if table not queried
    }
  }

  return NextResponse.json({
    success: true,
    broadcasts: [],
    channels: {
      qotd: DISCORD_PRELOADED_CHANNELS.QOTD,
      announcements: DISCORD_PRELOADED_CHANNELS.ANNOUNCEMENTS,
      top_scorers: DISCORD_PRELOADED_CHANNELS.TOP_SCORERS,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      action = 'daily_question',
      webhookUrl,
      botToken,
      channelId,
      channelType, // 'qotd' | 'announcements' | 'top_scorers' | 'custom'
      questionId,
      category,
      title,
      content,
      actionUrl,
      safetyConfirmed = false,
      confirmTopScorers = false,
    } = body;

    // 1. Resolve Target Channel ID with preloads
    let targetChannelId = channelId ? channelId.trim() : '';

    if (!targetChannelId) {
      if (channelType === 'qotd' || action === 'daily_question' || action === 'random_question' || action === 'custom_question') {
        targetChannelId = DISCORD_PRELOADED_CHANNELS.QOTD; // 1557784291516092517 (Preloaded)
      } else if (channelType === 'announcements' || action === 'announcement') {
        targetChannelId = DISCORD_PRELOADED_CHANNELS.ANNOUNCEMENTS; // 1557802088350752898 (Preloaded)
      } else if (channelType === 'top_scorers' || action === 'leaderboard') {
        // Safety gate: top scorers is explicitly NOT preloaded by default
        if (!confirmTopScorers && !safetyConfirmed) {
          return NextResponse.json(
            {
              success: false,
              error: 'Safety Requirement: Top Scorers channel (1557804813176017007) is not preloaded by default for student privacy. Please confirm safety before broadcasting.',
              requiresConfirmation: true,
            },
            { status: 400 }
          );
        }
        targetChannelId = DISCORD_PRELOADED_CHANNELS.TOP_SCORERS;
      } else {
        targetChannelId = DISCORD_PRELOADED_CHANNELS.QOTD;
      }
    }

    const supabase = getSupabaseServerClient();
    let payload: any = null;
    let summary = '';
    let referencedQuestionId: string | null = null;
    let broadcastType = action;

    // 2. Prepare Payload based on Action
    switch (action) {
      case 'test_ping': {
        payload = buildDiscordTestPingEmbed();
        summary = 'Diagnostic connection ping sent to Discord.';
        break;
      }

      case 'custom_message': {
        if (!content || !content.trim()) {
          return NextResponse.json(
            { success: false, error: 'Custom message content is required.' },
            { status: 400 }
          );
        }
        if (!safetyConfirmed) {
          return NextResponse.json(
            {
              success: false,
              error: 'Safety verification is required before sending custom messages to Discord.',
              requiresConfirmation: true,
            },
            { status: 400 }
          );
        }
        payload = buildDiscordCustomMessageEmbed(
          title || 'Official Community Update',
          content.trim(),
          {
            actionUrl: actionUrl || 'https://alawigat.com',
            isSafetyVerified: true,
          }
        );
        summary = `Custom Message: ${title ? `"${title}" - ` : ''}${content.trim().slice(0, 50)}...`;
        broadcastType = 'custom_message';
        break;
      }

      case 'announcement': {
        if (!content && !title) {
          return NextResponse.json(
            { success: false, error: 'Announcement title or content is required.' },
            { status: 400 }
          );
        }
        payload = buildDiscordAnnouncementEmbed(
          title || 'Platform Announcement',
          content || 'New updates are live on GAT Prep!',
          actionUrl || 'https://alawigat.com'
        );
        summary = `Announcement: ${title || 'Notice'}`;
        break;
      }

      case 'leaderboard': {
        // Top scorers is not preloaded by default - safety check
        if (!confirmTopScorers && !safetyConfirmed) {
          return NextResponse.json(
            {
              success: false,
              error: 'Notice: Top Scorers channel is not preloaded by default. Please verify student privacy confirmation before firing leaderboard.',
              requiresConfirmation: true,
            },
            { status: 400 }
          );
        }

        let topStudents: Array<{ name: string; accuracy: number; total: number }> = [];

        if (supabase) {
          try {
            const { data: profiles } = await supabase
              .from('profiles')
              .select('display_name, total_drills_completed, accuracy_pct')
              .order('accuracy_pct', { ascending: false })
              .limit(5);

            if (profiles && profiles.length > 0) {
              topStudents = profiles.map((p) => ({
                name: p.display_name || 'Anonymous Scholar',
                accuracy: Number(p.accuracy_pct) || 0,
                total: Number(p.total_drills_completed) || 0,
              }));
            }
          } catch {
            // ignore
          }
        }

        if (topStudents.length === 0) {
          topStudents = [
            { name: 'Ali (Saudi Arabia)', accuracy: 96, total: 240 },
            { name: 'Sarah (Riyadh)', accuracy: 94, total: 198 },
            { name: 'Omar (Jeddah)', accuracy: 91, total: 175 },
            { name: 'Noor (Dammam)', accuracy: 89, total: 140 },
          ];
        }

        payload = buildDiscordLeaderboardEmbed(topStudents);
        summary = `Leaderboard broadcast with top ${topStudents.length} scholars.`;
        break;
      }

      case 'random_question':
      case 'custom_question':
      case 'daily_question':
      default: {
        let questionToBroadcast: GATQuestion | null = null;

        if (questionId) {
          if (supabase) {
            const { data } = await supabase
              .from('questions')
              .select('*')
              .eq('id', questionId)
              .single();
            if (data) questionToBroadcast = data as GATQuestion;
          }
          if (!questionToBroadcast) {
            questionToBroadcast = defaultQuestions.find((q) => q.id === questionId) || null;
          }
        }

        if (!questionToBroadcast && action === 'random_question') {
          if (supabase) {
            let query = supabase.from('questions').select('*');
            if (category) query = query.eq('category', category);
            const { data } = await query;
            if (data && data.length > 0) {
              const randomIndex = Math.floor(Math.random() * data.length);
              questionToBroadcast = data[randomIndex] as GATQuestion;
            }
          }
          if (!questionToBroadcast) {
            const pool = category
              ? defaultQuestions.filter((q) => q.category.toLowerCase() === category.toLowerCase())
              : defaultQuestions;
            const randomIndex = Math.floor(Math.random() * pool.length);
            questionToBroadcast = pool[randomIndex] || defaultQuestions[0];
          }
        }

        if (!questionToBroadcast) {
          if (supabase) {
            const { data } = await supabase.from('questions').select('*');
            if (data && data.length > 0) {
              const dayOfYear = Math.floor(
                (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
              );
              questionToBroadcast = data[dayOfYear % data.length] as GATQuestion;
            }
          }
          if (!questionToBroadcast) {
            const dayOfYear = Math.floor(
              (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
            );
            questionToBroadcast = defaultQuestions[dayOfYear % defaultQuestions.length];
          }
        }

        if (!questionToBroadcast) {
          return NextResponse.json({ success: false, error: 'Question could not be found.' }, { status: 404 });
        }

        referencedQuestionId = questionToBroadcast.id;
        payload = buildDiscordQuestionEmbed(questionToBroadcast, action === 'custom_question');
        summary = `Question ${questionToBroadcast.id}: ${questionToBroadcast.prompt?.slice(0, 50)}...`;
        break;
      }
    }

    // 3. Dispatch to Discord (supports Webhook URL or Bot Token + Target Channel ID)
    const effectiveBotToken = botToken || process.env.DISCORD_BOT_TOKEN;

    await sendDiscordBroadcast({
      webhookUrl,
      botToken: effectiveBotToken,
      channelId: targetChannelId,
      payload,
    });

    // 4. Save log to Supabase if connected
    if (supabase) {
      try {
        await supabase.from('discord_broadcasts').insert({
          question_id: referencedQuestionId,
          broadcast_type: broadcastType,
          discord_channel: targetChannelId || channelId || 'webhook',
          payload_summary: summary,
          status: 'success',
          sent_at: new Date().toISOString(),
        });
      } catch (logErr) {
        console.warn('Failed to insert discord broadcast log into Supabase:', logErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully dispatched to Discord channel (${targetChannelId})!`,
      channelId: targetChannelId,
      summary,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: err?.message || 'Failed to dispatch Discord message.',
      },
      { status: 500 }
    );
  }
}
