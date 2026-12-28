import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

interface QuestionReportRecord {
  id: string;
  questionId: string;
  issue: string;
  details: string;
  userEmail?: string;
  status: 'pending' | 'resolved';
  createdAt: string;
}

// In-memory fallback report store for local development or when Supabase table is not yet migrated
const globalMemoryReports: QuestionReportRecord[] = [];

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || undefined;
  const supabase = getSupabaseServerClient(authHeader);
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('question_reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        return NextResponse.json({
          success: true,
          reports: data.map((d: any) => ({
            id: d.id,
            questionId: d.question_id || d.questionId,
            issue: d.issue,
            details: d.details || '',
            userEmail: d.user_email || d.userEmail || 'Anonymous',
            status: d.status || 'pending',
            createdAt: d.created_at || d.createdAt,
          })),
        });
      }
    } catch {
      // Table might not exist yet; fall through to memory reports
    }
  }

  return NextResponse.json({
    success: true,
    reports: globalMemoryReports,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { questionId, issue, details, userEmail } = body;

    if (!questionId || !issue) {
      return NextResponse.json(
        { success: false, error: 'questionId and issue are required.' },
        { status: 400 }
      );
    }

    const reportItem: QuestionReportRecord = {
      id: `report-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      questionId: String(questionId).trim(),
      issue: String(issue).trim(),
      details: String(details || '').trim(),
      userEmail: userEmail ? String(userEmail).trim() : undefined,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    // 1. Save to in-memory store
    globalMemoryReports.unshift(reportItem);

    // 2. Try persisting to Supabase if connected
    const authHeader = req.headers.get('authorization') || undefined;
    const supabase = getSupabaseServerClient(authHeader);
    if (supabase) {
      try {
        await supabase.from('question_reports').insert({
          id: reportItem.id,
          question_id: reportItem.questionId,
          issue: reportItem.issue,
          details: reportItem.details,
          user_email: reportItem.userEmail,
          status: 'pending',
          created_at: reportItem.createdAt,
        });
      } catch (dbErr) {
        console.warn('Could not insert to question_reports table (table may not exist yet):', dbErr);
      }
    }

    // 3. Optional: Dispatch to Discord Webhook if configured
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (webhookUrl && webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            embeds: [
              {
                title: '🚨 New Student Question Report',
                description: `A question was flagged in GAT Prep Mock Exam Arena.`,
                color: 15548997, // High alert red
                fields: [
                  { name: 'Question ID', value: `\`${reportItem.questionId}\``, inline: true },
                  { name: 'Category', value: reportItem.issue, inline: true },
                  { name: 'Student', value: reportItem.userEmail || 'Anonymous Student', inline: true },
                  {
                    name: 'Details / Feedback',
                    value: reportItem.details || '_No additional notes provided_',
                  },
                ],
                footer: { text: 'GAT Prep Quality Control' },
                timestamp: reportItem.createdAt,
              },
            ],
          }),
        });
      } catch (discordErr) {
        console.warn('Failed to dispatch report to Discord webhook:', discordErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Question report registered successfully.',
      report: reportItem,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to submit report.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { reportId, status } = body;

    if (!reportId || !status) {
      return NextResponse.json({ success: false, error: 'reportId and status required' }, { status: 400 });
    }

    // Update in memory
    const existing = globalMemoryReports.find((r) => r.id === reportId);
    if (existing) {
      existing.status = status;
    }

    const authHeader = req.headers.get('authorization') || undefined;
    const supabase = getSupabaseServerClient(authHeader);
    if (supabase) {
      try {
        await supabase
          .from('question_reports')
          .update({ status })
          .eq('id', reportId);
      } catch {}
    }

    return NextResponse.json({ success: true, status });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
