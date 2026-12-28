import { NextRequest, NextResponse } from 'next/server';
import { buildDiscordQuestionEmbed, sendDiscordWebhook } from '@/lib/discord/webhook';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { GATQuestion } from '@/types/gat';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const webhookUrl = body.webhookUrl || process.env.DISCORD_WEBHOOK_URL || '';
    const question: GATQuestion = body.question;

    if (!webhookUrl) {
      return NextResponse.json(
        {
          success: false,
          error: 'No Discord Webhook URL provided. Enter webhook URL or configure DISCORD_WEBHOOK_URL in environment.',
        },
        { status: 400 }
      );
    }

    if (!question || (!question.prompt && !(question as any).context) || !question.options) {
      return NextResponse.json(
        { success: false, error: 'Incomplete question payload. Prompt and options are required.' },
        { status: 400 }
      );
    }

    const payload = buildDiscordQuestionEmbed(question, true);
    await sendDiscordWebhook(webhookUrl, payload);

    const supabase = getSupabaseServerClient();
    if (supabase) {
      try {
        await supabase.from('discord_broadcasts').insert({
          question_id: question.id || 'custom',
          broadcast_type: 'custom_question',
          payload_summary: (question.prompt || (question as any).context)?.slice(0, 100),
          status: 'success',
        });
      } catch {}
    }

    return NextResponse.json({
      success: true,
      message: 'Custom question successfully broadcasted to Discord!',
      sentAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
