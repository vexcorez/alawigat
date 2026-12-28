import { NextRequest, NextResponse } from 'next/server';
import { mockQuestions as defaultQuestions } from '@/data/mockQuestions';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { buildDiscordQuestionEmbed, sendDiscordWebhook } from '@/lib/discord/webhook';
import type { GATQuestion } from '@/types/gat';

export async function POST(req: NextRequest) {
  try {
    let webhookUrl = process.env.DISCORD_WEBHOOK_URL || '';
    let targetQuestionId: string | null = null;

    try {
      const body = await req.json();
      if (body?.webhookUrl) webhookUrl = body.webhookUrl;
      if (body?.questionId) targetQuestionId = body.questionId;
    } catch {}

    if (!webhookUrl) {
      return NextResponse.json(
        {
          success: false,
          error: 'No Discord Webhook URL configured. Provide webhookUrl in request body or set DISCORD_WEBHOOK_URL in environment.',
        },
        { status: 400 }
      );
    }

    let selectedQuestion: GATQuestion | null = null;
    const supabase = getSupabaseServerClient();

    if (supabase) {
      if (targetQuestionId) {
        const { data } = await supabase
          .from('questions')
          .select('*')
          .eq('id', targetQuestionId)
          .single();
        if (data) selectedQuestion = data as GATQuestion;
      } else {
        const { data } = await supabase.from('questions').select('*');
        if (data && data.length > 0) {
          const dayOfYear = Math.floor(
            (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
          );
          const index = dayOfYear % data.length;
          selectedQuestion = data[index] as GATQuestion;
        }
      }
    }

    if (!selectedQuestion) {
      if (targetQuestionId) {
        selectedQuestion = defaultQuestions.find((q) => q.id === targetQuestionId) || defaultQuestions[0];
      } else {
        const dayOfYear = Math.floor(
          (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
        );
        const index = dayOfYear % defaultQuestions.length;
        selectedQuestion = defaultQuestions[index];
      }
    }

    if (!selectedQuestion) {
      return NextResponse.json(
        { success: false, error: 'No questions available in bank to dispatch.' },
        { status: 404 }
      );
    }

    const payload = buildDiscordQuestionEmbed(selectedQuestion, false);
    await sendDiscordWebhook(webhookUrl, payload);

    if (supabase) {
      try {
        await supabase.from('discord_broadcasts').insert({
          question_id: selectedQuestion.id,
          broadcast_type: 'daily_question',
          payload_summary: selectedQuestion.prompt?.slice(0, 100),
          status: 'success',
        });
      } catch {}
    }

    return NextResponse.json({
      success: true,
      message: `Daily question (${selectedQuestion.id}) successfully dispatched to Discord!`,
      question: {
        id: selectedQuestion.id,
        topic: selectedQuestion.topic,
        category: selectedQuestion.category,
      },
      sentAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
