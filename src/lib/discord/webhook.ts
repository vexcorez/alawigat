import type { GATQuestion } from '@/types/gat';

function cleanLatexForDiscord(text: string): string {
  if (!text) return '';
  return text
    .replace(/\$\$(.*?)\$\$/g, '$1')
    .replace(/\$(.*?)\$/g, '$1')
    .replace(/\\frac\{(.*?)\}\{(.*?)\}/g, '($1 / $2)')
    .replace(/\\sqrt\{(.*?)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\ne/g, '≠')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\theta/g, 'θ')
    .replace(/\\pi/g, 'π')
    .replace(/\\circ/g, '°');
}

export function buildDiscordQuestionEmbed(question: GATQuestion, isCustom = false) {
  const qAny = question as any;
  const prompt = question.prompt || qAny.context || '';
  const difficulty = (question.difficulty || 'target').toUpperCase();
  const shortcut = qAny.shortcutRule || qAny.shortcut_rule || qAny.speedShortcut || 'Derive directly using core concept.';
  const correctOption = question.correctOption || qAny.correct_option || 'A';
  const derivationSteps: string[] = Array.isArray(qAny.derivationSteps)
    ? qAny.derivationSteps
    : Array.isArray(qAny.derivation_steps)
    ? qAny.derivation_steps
    : Array.isArray(qAny.explanationSteps)
    ? qAny.explanationSteps
    : [];

  const optionsText = (question.options || [])
    .map((opt) => {
      const emoji = opt.id === 'A' ? '🇦' : opt.id === 'B' ? '🇧' : opt.id === 'C' ? '🇨' : '🇩';
      return `${emoji} **Option ${opt.id}:** ${cleanLatexForDiscord(opt.text)}`;
    })
    .join('\n\n');

  const derivationSnippet = derivationSteps.length > 0
    ? derivationSteps.map((s: string, i: number) => `${i + 1}. ${cleanLatexForDiscord(s)}`).join('\n')
    : '';

  const spoilerReveal = `||**Key:** Option **${correctOption}**\n\n💡 **30-Second Rule:** ${cleanLatexForDiscord(
    shortcut
  )}${derivationSnippet ? `\n\n📝 **Proof:**\n${derivationSnippet}` : ''}||`;

  return {
    username: 'AlawiGAT Daily Bot',
    avatar_url: 'https://alawigat.com/icon.png',
    embeds: [
      {
        title: isCustom ? '🎯 AlawiGAT - Practice Challenge' : '🦉 AlawiGAT - Daily Question of the Day',
        url: `https://alawigat.com/practice?id=${question.id}`,
        color: 0x18181b,
        description: `### **Question Prompt:**\n${cleanLatexForDiscord(prompt)}\n\n---\n### **Multiple Choice Options:**\n${optionsText}`,
        fields: [
          {
            name: '🏷️ Category & Topic',
            value: `**${(question.category || 'Quantitative').toUpperCase()}** • ${(question.topic || 'General').toUpperCase()} (${difficulty})`,
            inline: true,
          },
          {
            name: '⏱️ Target Speed',
            value: '45 seconds',
            inline: true,
          },
          {
            name: '🙈 Answer & Derivation (Click Spoiler to Reveal)',
            value: spoilerReveal,
            inline: false,
          },
        ],
        footer: {
          text: 'AlawiGAT Cognitive Engine • Click link to solve in CBT Simulator',
          icon_url: 'https://alawigat.com/icon.png',
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export function buildDiscordAnnouncementEmbed(title: string, message: string, actionUrl?: string) {
  return {
    username: 'AlawiGAT Official Bot',
    avatar_url: 'https://alawigat.com/icon.png',
    embeds: [
      {
        title: `📢 ${title || 'AlawiGAT Community Announcement'}`,
        url: actionUrl || 'https://alawigat.com',
        color: 0x5865f2, // Discord blurple
        description: message,
        fields: [
          {
            name: '⚡ Platform Link',
            value: `[Launch AlawiGAT Platform](${actionUrl || 'https://alawigat.com'})`,
            inline: true,
          },
          {
            name: '🎯 Qiyas GAT Curriculum',
            value: 'Quantitative & Verbal Drills',
            inline: true,
          },
        ],
        footer: {
          text: 'AlawiGAT Community Announcements • Official Dispatch',
          icon_url: 'https://alawigat.com/icon.png',
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export function buildDiscordLeaderboardEmbed(topStudents: Array<{ name: string; accuracy: number; total: number }>) {
  const rankingLines = topStudents && topStudents.length > 0
    ? topStudents.map((s, idx) => {
        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🎖️';
        return `${medal} **#${idx + 1} ${s.name}** - ${s.accuracy}% accuracy (${s.total} questions)`;
      }).join('\n')
    : 'No active student attempts recorded yet.';

  return {
    username: 'AlawiGAT Leaderboard Bot',
    avatar_url: 'https://alawigat.com/icon.png',
    embeds: [
      {
        title: '🏆 AlawiGAT Weekly Scholar Leaderboard',
        url: 'https://alawigat.com/dashboard',
        color: 0x10b981, // Emerald green
        description: `Here are the top performing GAT students this week on **AlawiGAT**:\n\n${rankingLines}`,
        fields: [
          {
            name: '🎯 Climb the Ranks',
            value: 'Practice questions daily in the [CBT Exam Arena](https://alawigat.com/arena) to raise your percentile!',
            inline: false,
          },
        ],
        footer: {
          text: 'AlawiGAT Leaderboard Engine',
          icon_url: 'https://alawigat.com/icon.png',
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export const DISCORD_PRELOADED_CHANNELS = {
  QOTD: '1557784291516092517', // Preloaded
  ANNOUNCEMENTS: '1557802088350752898', // Preloaded
  TOP_SCORERS: '1557804813176017007', // Known ID, but deliberately NOT preloaded by default for safety
} as const;

export function buildDiscordCustomMessageEmbed(
  title: string,
  content: string,
  options?: {
    color?: number;
    actionUrl?: string;
    isSafetyVerified?: boolean;
    footerText?: string;
  }
) {
  const isSafe = options?.isSafetyVerified ?? true;
  return {
    username: 'AlawiGAT Official Bot',
    avatar_url: 'https://alawigat.com/icon.png',
    embeds: [
      {
        title: title ? `💬 ${title}` : '💬 AlawiGAT Community Update',
        url: options?.actionUrl || 'https://alawigat.com',
        color: options?.color || 0x5865f2,
        description: cleanLatexForDiscord(content),
        fields: isSafe
          ? [
              {
                name: '🛡️ Safety Verification',
                value: 'Verified by AlawiGAT Moderator & Safety Protocol',
                inline: true,
              },
            ]
          : undefined,
        footer: {
          text: options?.footerText || 'AlawiGAT Official Discord Dispatch • alawigat.com',
          icon_url: 'https://alawigat.com/icon.png',
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export function buildDiscordTestPingEmbed() {
  return {
    username: 'AlawiGAT Bot System',
    avatar_url: 'https://alawigat.com/icon.png',
    embeds: [
      {
        title: '🟢 AlawiGAT Discord Bot Online & Connected!',
        description: 'Successfully verified connection between AlawiGAT website and your Discord server.\n\nPreloaded channels:\n• **QOTD:** `1557784291516092517`\n• **Announcements:** `1557802088350752898`\n• **Top Scorers:** `1557804813176017007` (Manual safety confirmation required)',
        color: 0x22c55e, // Green
        fields: [
          { name: 'Latency', value: '⚡ Fast (HTTP REST)', inline: true },
          { name: 'Status', value: 'Active', inline: true },
          { name: 'Platform', value: 'AlawiGAT Next.js 16 + Supabase', inline: true },
        ],
        footer: { text: 'AlawiGAT Diagnostic Ping' },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export async function sendDiscordBroadcast(options: {
  webhookUrl?: string;
  botToken?: string;
  channelId?: string;
  payload: any;
}) {
  const { webhookUrl, botToken, channelId, payload } = options;

  // Option A: Bot Token + Channel ID (Discord Application API)
  if (botToken && channelId) {
    const cleanedToken = botToken.replace(/^Bot\s+/i, '').trim();
    const discordApiUrl = `https://discord.com/api/v10/channels/${channelId.trim()}/messages`;

    const response = await fetch(discordApiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bot ${cleanedToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        embeds: payload.embeds,
        content: payload.content || undefined,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Discord Bot API Error (${response.status}): ${errorText}`);
    }

    return await response.json();
  }

  // Option B: Webhook URL
  const targetWebhook = webhookUrl || process.env.DISCORD_WEBHOOK_URL;
  if (!targetWebhook || !targetWebhook.startsWith('https://discord.com/api/webhooks/')) {
    throw new Error('Please provide a valid Discord Webhook URL (starts with https://discord.com/api/webhooks/) or Discord Bot Token + Channel ID.');
  }

  const response = await fetch(targetWebhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Discord Webhook Error (${response.status}): ${errorText}`);
  }

  return { success: true };
}

export async function sendDiscordWebhook(webhookUrl: string, payload: any) {
  return sendDiscordBroadcast({ webhookUrl, payload });
}

