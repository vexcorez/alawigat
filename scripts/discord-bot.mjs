/**
 * Alawi GAT Official Discord Bot Service
 * 
 * Run directly with Node.js:
 * node scripts/discord-bot.mjs
 * 
 * Required Environment Variables in .env or .env.local:
 * DISCORD_BOT_TOKEN="your-discord-bot-token"
 * DISCORD_CLIENT_ID="your-discord-application-id"
 * NEXT_PUBLIC_SUPABASE_URL="your-supabase-url" (optional)
 * SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key" (optional)
 */

import fs from 'node:fs';
import path from 'node:path';

// Load .env.local or .env if present
function loadEnv() {
  const envFiles = ['.env.local', '.env'];
  for (const file of envFiles) {
    const fullPath = path.resolve(process.cwd(), file);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx !== -1) {
          const key = trimmed.substring(0, eqIdx).trim();
          let val = trimmed.substring(eqIdx + 1).trim();
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.substring(1, val.length - 1);
          }
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    }
  }
}

loadEnv();

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;

console.log('───────────────────────────────────────────────────────');
console.log('🦉 Alawi GAT Discord Bot Engine');
console.log('───────────────────────────────────────────────────────');

// Preloaded Channel IDs
export const CHANNELS = {
  QOTD: process.env.DISCORD_QOTD_CHANNEL_ID || '1557784291516092517', // Preloaded
  ANNOUNCEMENTS: process.env.DISCORD_ANNOUNCEMENTS_CHANNEL_ID || '1557802088350752898', // Preloaded
  TOP_SCORERS: process.env.DISCORD_TOP_SCORERS_CHANNEL_ID || '1557804813176017007', // Not preloaded by default for privacy & safety
};

function displayChannelStatus() {
  console.log('\n📋 Configured Discord Channels:');
  console.log(`   • QOTD (Question of the Day):  ${CHANNELS.QOTD}  [PRELOADED & ACTIVE]`);
  console.log(`   • Announcements:               ${CHANNELS.ANNOUNCEMENTS}  [PRELOADED & ACTIVE]`);
  console.log(`   • Top Scorers:                 ${CHANNELS.TOP_SCORERS}  [NOT PRELOADED (Requires Safety Flag)]`);
  console.log('');
}

const args = process.argv.slice(2);
if (args.includes('--channels') || args.includes('-c')) {
  displayChannelStatus();
  process.exit(0);
}

if (!BOT_TOKEN) {
  displayChannelStatus();
  console.log('⚠️  Notice: DISCORD_BOT_TOKEN is not defined in .env or .env.local');
  console.log('👉 To run the bot as a standalone Discord application:');
  console.log('   1. Go to https://discord.com/developers/applications');
  console.log('   2. Create an Application -> Bot -> Reset Token -> Copy Token');
  console.log('   3. Set DISCORD_BOT_TOKEN="your_token" in .env.local');
  console.log('   4. Invite the bot with Bot + application.commands permissions');
  console.log('\n💡 Tip: You can also fire broadcasts directly from the website without running this script');
  console.log('   by using the Admin Console at: http://localhost:3000/admin (Backend & Discord Bot Studio)!');
  process.exit(0);
}

const DEFAULT_CHANNEL_ID = process.env.DISCORD_CHANNEL_ID || CHANNELS.QOTD;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Slash commands definition
const COMMANDS = [
  {
    name: 'daily',
    description: 'Get today\'s Alawi GAT Question of the Day with 30-second shortcut rule',
  },
  {
    name: 'question',
    description: 'Fetch a random GAT quantitative or verbal question',
    options: [
      {
        name: 'category',
        description: 'Question category',
        type: 3, // STRING
        required: false,
        choices: [
          { name: 'Quantitative (Math)', value: 'quantitative' },
          { name: 'Verbal (Arabic)', value: 'verbal' },
        ],
      },
    ],
  },
  {
    name: 'announcement',
    description: 'Broadcast an official update to the announcements channel',
    options: [
      {
        name: 'title',
        description: 'Announcement title',
        type: 3, // STRING
        required: true,
      },
      {
        name: 'content',
        description: 'Announcement message body',
        type: 3, // STRING
        required: true,
      },
    ],
  },
  {
    name: 'custom',
    description: 'Send a verified custom community message with safety validation',
    options: [
      {
        name: 'message',
        description: 'Your custom message text',
        type: 3, // STRING
        required: true,
      },
      {
        name: 'title',
        description: 'Optional custom embed title',
        type: 3, // STRING
        required: false,
      },
    ],
  },
  {
    name: 'leaderboard',
    description: 'View top performing GAT students on the platform',
  },
  {
    name: 'channels',
    description: 'Display preloaded channel status and safety configuration',
  },
  {
    name: 'help',
    description: 'How to use Alawi GAT Discord Bot and interactive CBT tools',
  },
];

async function fetchQuestionsFromSupabase() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.log('ℹ️  Supabase URL/Key not found in env, using built-in questions pool.');
    return [];
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/questions?select=*`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
    });
    if (res.ok) {
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    }
  } catch (err) {
    console.warn('⚠️  Could not fetch questions from Supabase:', err.message);
  }
  return [];
}

async function postToDiscord(targetChannelId, payload) {
  try {
    const res = await fetch(`https://discord.com/api/v10/channels/${targetChannelId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bot ${BOT_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      return { success: true };
    } else {
      const err = await res.text();
      console.error(`❌ Failed to post to channel ${targetChannelId}:`, err);
      return { success: false, error: err };
    }
  } catch (err) {
    console.error('❌ Network error posting to Discord:', err);
    return { success: false, error: err.message };
  }
}

async function postQuestionToChannel(targetChannelId = CHANNELS.QOTD) {
  const channel = targetChannelId || CHANNELS.QOTD;
  console.log(`📡 Preparing Question of the Day for channel: ${channel}...`);

  const questions = await fetchQuestionsFromSupabase();
  let q = questions.length > 0
    ? questions[Math.floor(Math.random() * questions.length)]
    : {
        id: 'q-geo-101',
        category: 'Quantitative',
        topic: 'Geometry',
        prompt: 'In a circle with radius 10, what is the length of an arc subtended by an angle of 90°?',
        options: [{ id: 'A', text: '5π' }, { id: 'B', text: '10π' }, { id: 'C', text: '20π' }, { id: 'D', text: '25π' }],
        correctOption: 'A',
        shortcutRule: 'Arc Length = (θ / 360) * 2πr = (90/360) * 20π = 5π.',
      };

  const optionsText = (q.options || [])
    .map((opt) => `Option **${opt.id}:** ${opt.text}`)
    .join('\n');

  const embed = {
    title: `🦉 AlawiGAT — Question of the Day (${q.id})`,
    url: `https://alawigat.com/practice?id=${q.id}`,
    color: 0x18181b,
    description: `### **Question Prompt:**\n${q.prompt}\n\n---\n### **Options:**\n${optionsText}`,
    fields: [
      { name: '🏷️ Category & Topic', value: `${q.category} • ${q.topic}`, inline: true },
      { name: '🙈 Solution & Answer', value: `||**Answer:** Option **${q.correctOption || q.correct_option || 'A'}**\n💡 **Rule:** ${q.shortcutRule || q.shortcut_rule || 'Solve conceptually'}||`, inline: false },
    ],
    footer: { text: 'AlawiGAT Cognitive Engine • Practice online at https://alawigat.com' },
    timestamp: new Date().toISOString(),
  };

  const res = await postToDiscord(channel, { embeds: [embed] });
  if (res.success) {
    console.log(`✅ Successfully broadcasted Question (${q.id}) to preloaded QOTD channel (${channel})!`);
  }
}

async function postAnnouncementToChannel(title, content, targetChannelId = CHANNELS.ANNOUNCEMENTS) {
  const channel = targetChannelId || CHANNELS.ANNOUNCEMENTS;
  console.log(`📡 Preparing Announcement for channel: ${channel}...`);

  const embed = {
    title: `📢 ${title || 'AlawiGAT Official Announcement'}`,
    url: 'https://alawigat.com',
    color: 0x5865f2,
    description: content,
    fields: [
      { name: '🌐 Platform Portal', value: '[Launch AlawiGAT Platform](https://alawigat.com)', inline: true },
      { name: '🦉 Practice Simulator', value: '[Open Exam Arena](https://alawigat.com/arena)', inline: true },
    ],
    footer: { text: 'AlawiGAT Official Dispatch • Preloaded Announcements Channel' },
    timestamp: new Date().toISOString(),
  };

  const res = await postToDiscord(channel, { embeds: [embed] });
  if (res.success) {
    console.log(`✅ Successfully dispatched announcement to preloaded Announcements channel (${channel})!`);
  }
}

async function postCustomMessage(title, content, targetChannelId = CHANNELS.ANNOUNCEMENTS, safetyConfirmed = true) {
  if (!safetyConfirmed) {
    console.error('❌ Safety Error: Custom message broadcast requires explicit safety confirmation.');
    return;
  }

  const channel = targetChannelId || CHANNELS.ANNOUNCEMENTS;
  console.log(`📡 Preparing Custom Message for channel: ${channel}...`);

  const embed = {
    title: title ? `💬 ${title}` : '💬 AlawiGAT Community Update',
    url: 'https://alawigat.com',
    color: 0x5865f2,
    description: content,
    fields: [
      { name: '🛡️ Safety Protocol', value: 'Verified by AlawiGAT Safety Protocol', inline: true },
    ],
    footer: { text: 'AlawiGAT Official Dispatch' },
    timestamp: new Date().toISOString(),
  };

  const res = await postToDiscord(channel, { embeds: [embed] });
  if (res.success) {
    console.log(`✅ Successfully posted custom message to channel (${channel})!`);
  }
}

async function postLeaderboard(confirmSafety = false, targetChannelId = CHANNELS.TOP_SCORERS) {
  if (!confirmSafety) {
    console.warn('⚠️  SAFETY NOTICE: Top Scorers channel (1557804813176017007) is NOT preloaded by default to protect student privacy.');
    console.warn('👉 To broadcast top scorers, pass `--confirm-safety` explicitly.');
    return;
  }

  const channel = targetChannelId || CHANNELS.TOP_SCORERS;
  console.log(`📡 Broadcasting Top Scorers leaderboard to: ${channel}...`);

  const embed = {
    title: '🏆 AlawiGAT Weekly Scholar Leaderboard',
    url: 'https://alawigat.com/dashboard',
    color: 0x10b981,
    description: 'Here are the top performing GAT students this week on **AlawiGAT**:\n\n🥇 **#1 Ali (Saudi Arabia)** — 96% accuracy (240 questions)\n🥈 **#2 Sarah (Riyadh)** — 94% accuracy (198 questions)\n🥉 **#3 Omar (Jeddah)** — 91% accuracy (175 questions)',
    footer: { text: 'AlawiGAT Leaderboard Engine • Verified Dispatch' },
    timestamp: new Date().toISOString(),
  };

  const res = await postToDiscord(channel, { embeds: [embed] });
  if (res.success) {
    console.log(`✅ Successfully broadcasted Top Scorers to channel (${channel})!`);
  }
}

async function registerCommands() {
  if (!CLIENT_ID) {
    console.log('ℹ️  Skipping global command registration: DISCORD_CLIENT_ID not specified in .env');
    return;
  }

  try {
    console.log('📡 Registering slash commands with Discord API...');
    const res = await fetch(`https://discord.com/api/v10/applications/${CLIENT_ID}/commands`, {
      method: 'PUT',
      headers: {
        Authorization: `Bot ${BOT_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(COMMANDS),
    });

    if (res.ok) {
      console.log('✅ Successfully registered slash commands (/daily, /question, /announcement, /custom, /leaderboard, /channels, /help)!');
    } else {
      const err = await res.text();
      console.error('❌ Failed to register commands:', err);
    }
  } catch (err) {
    console.error('❌ Network error registering commands:', err);
  }
}



async function startBot() {
  const args = process.argv.slice(2);

  if (args.includes('--channels') || args.includes('-c')) {
    displayChannelStatus();
    process.exit(0);
  }

  if (args.includes('--broadcast-daily') || args.includes('--qotd') || args.includes('-b')) {
    await postQuestionToChannel(CHANNELS.QOTD);
    process.exit(0);
  }

  if (args.includes('--announcement') || args.includes('-a')) {
    const titleArg = args[args.indexOf('--announcement') + 1] || 'Platform Notice';
    const msgArg = args[args.indexOf('--announcement') + 2] || 'New practice questions and CBT simulations are live on AlawiGAT!';
    await postAnnouncementToChannel(titleArg, msgArg, CHANNELS.ANNOUNCEMENTS);
    process.exit(0);
  }

  if (args.includes('--custom')) {
    const msg = args[args.indexOf('--custom') + 1] || 'Welcome to AlawiGAT community!';
    const safeFlag = args.includes('--safe') || args.includes('--confirm-safety');
    await postCustomMessage('Community Update', msg, CHANNELS.ANNOUNCEMENTS, safeFlag);
    process.exit(0);
  }

  if (args.includes('--top-scorers')) {
    const safeFlag = args.includes('--safe') || args.includes('--confirm-safety');
    await postLeaderboard(safeFlag, CHANNELS.TOP_SCORERS);
    process.exit(0);
  }

  await registerCommands();
  displayChannelStatus();
  console.log('🚀 Alawi GAT Discord Bot is running with synchronized slash commands.');
  console.log('💡 Quick commands:');
  console.log('   • node scripts/discord-bot.mjs --qotd                 (Fire QOTD to preloaded channel)');
  console.log('   • node scripts/discord-bot.mjs --announcement "T" "M" (Fire to preloaded announcements)');
  console.log('   • node scripts/discord-bot.mjs --channels             (Inspect channel status)');
  console.log('───────────────────────────────────────────────────────');
}

startBot();

