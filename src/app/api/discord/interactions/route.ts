import { NextRequest, NextResponse } from 'next/server';
import { mockQuestions as defaultQuestions } from '@/data/mockQuestions';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import {
  buildDiscordQuestionEmbed,
  buildDiscordLeaderboardEmbed,
} from '@/lib/discord/webhook';
import type { GATQuestion } from '@/types/gat';

/**
 * Official Discord Application Interactions Endpoint
 * Configure this URL in the Discord Developer Portal:
 * https://your-domain.com/api/discord/interactions
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    let body: any;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    // Discord Interaction Type 1: PING (Handshake verification)
    if (body.type === 1) {
      return NextResponse.json({ type: 1 });
    }

    // Discord Interaction Type 2: APPLICATION_COMMAND (Slash Commands)
    if (body.type === 2) {
      const commandName = body.data?.name;
      const supabase = getSupabaseServerClient();

      if (commandName === 'daily' || commandName === 'question') {
        let question: GATQuestion | null = null;

        if (supabase) {
          const { data } = await supabase.from('questions').select('*');
          if (data && data.length > 0) {
            const index = commandName === 'daily'
              ? Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24) % data.length
              : Math.floor(Math.random() * data.length);
            question = data[index] as GATQuestion;
          }
        }

        if (!question) {
          const pool = defaultQuestions;
          const index = commandName === 'daily'
            ? Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24) % pool.length
            : Math.floor(Math.random() * pool.length);
          question = pool[index];
        }

        const embedPayload = buildDiscordQuestionEmbed(question, commandName === 'question');

        return NextResponse.json({
          type: 4, // CHANNEL_MESSAGE_WITH_SOURCE
          data: {
            embeds: embedPayload.embeds,
          },
        });
      }

      if (commandName === 'leaderboard') {
        const topStudents = [
          { name: 'Ali (Saudi Arabia)', accuracy: 96, total: 240 },
          { name: 'Sarah (Riyadh)', accuracy: 94, total: 198 },
          { name: 'Omar (Jeddah)', accuracy: 91, total: 175 },
        ];
        const embedPayload = buildDiscordLeaderboardEmbed(topStudents);

        return NextResponse.json({
          type: 4,
          data: {
            embeds: embedPayload.embeds,
          },
        });
      }

      if (commandName === 'help') {
        return NextResponse.json({
          type: 4,
          data: {
            content: '🐢 **GAT Prep Discord Bot Commands:**\n• `/daily` - Today\'s Question of the Day with 15-second shortcut rule\n• `/question` - Random GAT practice question from Supabase bank\n• `/leaderboard` - View top student rankings\n• Practice online at https://alawigat.com',
          },
        });
      }
    }

    return NextResponse.json({ type: 4, data: { content: 'Unknown command.' } });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Internal Error' }, { status: 500 });
  }
}
