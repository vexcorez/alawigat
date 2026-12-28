'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  FileJson,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Eye,
  BookOpen,
  Copy,
  Check,
  RefreshCw,
  Search,
  Filter,
  BarChart2,
  Settings,
  HelpCircle,
  Cpu,
  FileText,
  Save,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronRight,
  ListPlus,
  Cloud,
  Send,
  MessageSquare,
  Radio,
  DownloadCloud,
  ShieldAlert,
  Users,
  CheckCheck,
  Clock,
  Flag,
  Trophy,
  Bell,
  Play,
  Edit3
} from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import OwlLogo from '@/components/ui/OwlLogo';
import { DiscordBrandIcon } from '@/components/ui/BrandIcons';
import { useQuestionStore } from '@/context/QuestionStore';
import { useLessonStore, LessonArticle, LessonSection, DEFAULT_LESSON_ARTICLES, sanitizeLessonArticle } from '@/context/LessonStore';
import type { GATQuestion } from '@/types/gat';
import MathText from '@/components/math/MathText';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { normalizeQuestion } from '@/lib/questionUtils';
import { formatSiteTime } from '@/lib/learning-activity';

const SAMPLE_QUESTIONS_BATCH_JSON = `[
  {
    "id": "q-batch-geo-01",
    "type": "multiple_choice",
    "category": "quantitative",
    "topic": "geometry",
    "difficulty": "target",
    "prompt": "In the isosceles trapezoid $ABCD$, the top base $b_1 = 8$, the bottom base $b_2 = 12$, and the altitude $h = 3$. What is the area of the trapezoid?",
    "options": [
      { "id": "A", "text": "$24$" },
      { "id": "B", "text": "$30$" },
      { "id": "C", "text": "$36$" },
      { "id": "D", "text": "$48$" }
    ],
    "correctOption": "B",
    "shortcutRule": "Trapezoid Area = ((b1 + b2) / 2) * h = ((8 + 12)/2) * 3 = 10 * 3 = 30.",
    "derivationSteps": [
      "Formula: Area = \\\\frac{b_1 + b_2}{2} \\\\times h",
      "Sum of bases: $8 + 12 = 20$",
      "Divide by 2: $20 / 2 = 10$",
      "Multiply by height: $10 \\\\times 3 = 30$"
    ]
  },
  {
    "id": "q-batch-alg-02",
    "type": "multiple_choice",
    "category": "quantitative",
    "topic": "algebra",
    "difficulty": "benchmark",
    "prompt": "If $2^{x+3} = 32$, what is the value of $x$?",
    "options": [
      { "id": "A", "text": "$1$" },
      { "id": "B", "text": "$2$" },
      { "id": "C", "text": "$3$" },
      { "id": "D", "text": "$5$" }
    ],
    "correctOption": "B",
    "shortcutRule": "Express 32 as base 2: $32 = 2^5$. Then equate powers: $x + 3 = 5 \\\\implies x = 2$.",
    "derivationSteps": [
      "Convert 32 to base 2: $32 = 2^5$",
      "Equate exponents: $x + 3 = 5$",
      "Subtract 3 from both sides: $x = 2$"
    ]
  },
  {
    "id": "q-batch-geo-03",
    "type": "multiple_choice",
    "category": "quantitative",
    "topic": "geometry",
    "difficulty": "target",
    "prompt": "A right triangle has legs of length $6$ and $8$. What is the length of its hypotenuse?",
    "options": [
      { "id": "A", "text": "$10$" },
      { "id": "B", "text": "$12$" },
      { "id": "C", "text": "$14$" },
      { "id": "D", "text": "$16$" }
    ],
    "correctOption": "A",
    "shortcutRule": "Recognize the classic 3-4-5 Pythagorean triple scaled by 2: $3(2)=6, 4(2)=8 \\\\implies 5(2)=10$.",
    "derivationSteps": [
      "Pythagorean theorem: $c^2 = a^2 + b^2 = 6^2 + 8^2 = 36 + 64 = 100$",
      "Take the square root: $c = \\\\sqrt{100} = 10$"
    ]
  }
]`;

const SAMPLE_AI_LESSON_JSON = `{
  "id": "circle-theorems",
  "title": "Circle Theorems & Arc Inscriptions",
  "category": "Quantitative",
  "readingTime": "5 Min Read",
  "summary": "Master central angles, inscribed angles, tangent-radius orthogonality, and arc length proportions for Qiyas.",
  "contentSections": [
    {
      "heading": "1. Inscribed Angle vs Central Angle Theorem",
      "bodyText": "An angle inscribed in a circle with its vertex on the circumference is always half the measure of the central angle that subtends the same intercepted arc.",
      "latexFormula": "$$\\\\text{Inscribed Angle} = \\\\frac{1}{2} \\\\times \\\\text{Central Angle}$$",
      "keyTakeaway": "Shortcut Rule: If a central angle is 80°, any inscribed angle intercepting that exact same arc is guaranteed to be 40°."
    },
    {
      "heading": "2. Tangent-Radius Orthogonality",
      "bodyText": "A line tangent to a circle is always perpendicular (at exactly 90°) to the radius drawn to the point of tangency.",
      "latexFormula": "$$r \\\\perp \\\\text{Tangent Line} \\\\implies \\\\angle = 90^\\\\circ$$",
      "keyTakeaway": "Always draw the radius to any tangent point to instantly reveal a right triangle and apply the Pythagorean Theorem."
    }
  ],
  "interactiveCheck": {
    "question": "A central angle subtends an arc of 70°. What is the measure of an inscribed angle that subtends the same arc?",
    "options": ["35°", "70°", "140°", "20°"],
    "correctIndex": 0,
    "explanation": "By the Inscribed Angle Theorem, the inscribed angle is half of the central angle: 70° / 2 = 35°."
  }
}`;

const QUESTION_AI_PROMPT_TEMPLATE = `You are an expert Qiyas GAT Curriculum Author.
Transform the provided textbook questions into standardized JSON format adhering strictly to this schema:
[
  {
    "id": "q-unique-id",
    "type": "multiple_choice",
    "category": "quantitative",
    "topic": "geometry",
    "difficulty": "target",
    "prompt": "Question text with LaTeX equations in $...$ format",
    "figure": {
      "type": "geometry",
      "viewBox": "0 0 300 200",
      "elements": [
        { "type": "polygon", "points": [[30, 160], [270, 160], [150, 40]], "stroke": "#18181b", "strokeWidth": 2, "fill": "rgba(24, 24, 27, 0.04)" },
        { "type": "circle", "cx": 150, "cy": 160, "r": 120, "stroke": "#71717a", "strokeWidth": 2, "strokeDasharray": "4 4", "fill": "none" },
        { "type": "label", "x": 150, "y": 180, "text": "Diameter = 20", "anchor": "middle", "fontSize": 12, "color": "#18181b" }
      ]
    },
    "options": [
      { "id": "A", "text": "Option A" },
      { "id": "B", "text": "Option B" },
      { "id": "C", "text": "Option C" },
      { "id": "D", "text": "Option D" }
    ],
    "correctOption": "A",
    "shortcutRule": "30-second mental derivation rule",
    "derivationSteps": ["Step 1...", "Step 2..."]
  }
]

CRITICAL RULES:
1. FIGURE REQUIREMENT: For geometry questions (circles, triangles, rectangles, angles, transversals, shaded regions, trapezoids), ALWAYS include the "figure" object.
   - Format A (Vector Primitives): "type": "geometry", "viewBox": "0 0 300 200", "elements": [...]
     Element types: "polygon" (points: [[x,y],...]), "circle" (cx, cy, r), "line" (x1, y1, x2, y2), "arc" (cx, cy, r, startAngle, endAngle), "right_angle" (vertex: [x,y], size: 10), "angle_arc" (vertex: [x,y], radius: 20, startAngle, endAngle, label: "55°"), "label" (x, y, text, color)
   - Format B (Custom SVG): { "type": "custom_svg", "svgContent": "<svg viewBox='...'>...</svg>" }
2. NO CITATION/GROUNDING ARTIFACTS: NEVER output OCR or search grounding tokens like "[span_33](start_span)" or citations. Write 100% clean plain text with standard LaTeX $...$ only.`;

const LESSON_AI_PROMPT_TEMPLATE = `You are a Senior GAT Master Instructor.
Generate a comprehensive, step-by-step teaching article for the requested GAT topic adhering strictly to this schema:
{
  "id": "unique-lesson-id",
  "title": "Clean Article Title (No LaTeX in Title)",
  "category": "Quantitative",
  "readingTime": "5 Min Read",
  "summary": "Clear, concise article overview...",
  "contentSections": [
    {
      "heading": "1. Human-Readable Section Heading (e.g. 1. The 30°-60°-90° Special Right Triangle)",
      "bodyText": "Detailed conceptual explanation with standard inline $math$ equations...",
      "latexFormula": "$$Formula in KaTeX$$",
      "keyTakeaway": "Core 30-second shortcut rule..."
    }
  ],
  "interactiveCheck": {
    "question": "Verification question prompt...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Step-by-step concept explanation..."
  }
}

CRITICAL RULES FOR BEAUTIFUL OUTPUT:
1. ZERO CITATION TOKENS: NEVER output search grounding or citation markers like [cite: 1], [cite: 1, 2], [1], or reference brackets. Produce 100% clean educational prose.
2. CLEAN HEADINGS: Do NOT put raw LaTeX in "title" or "heading" (e.g. write "The 30°-60°-90° Triangle" instead of "$30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$").
3. INLINE MATH IN BODY: In bodyText, wrap formulas in single dollar signs like $c = \\sqrt{a^2 + b^2}$, $(3, 4, 5)$, $k$, or $2x$.
4. FORMULA CARD: Put the primary rule in "latexFormula" using double dollar signs like $$a^2 + b^2 = c^2$$.`;

const EMAIL_VERIFICATION_TEMPLATE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your GAT Prep Verification Code</title>
  <style>
    body { margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #09090b; -webkit-font-smoothing: antialiased; }
    .wrapper { width: 100%; background-color: #f4f4f5; padding: 40px 16px; }
    .container { max-width: 520px; margin: 0 auto; background-color: #ffffff; border-radius: 24px; border: 1px solid #e4e4e7; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05); }
    .header { background-color: #09090b; padding: 32px 24px; text-align: center; }
    .brand-title { color: #ffffff; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; margin: 12px 0 0 0; }
    .brand-subtitle { color: #a1a1aa; font-size: 12px; font-weight: 500; margin: 4px 0 0 0; }
    .content { padding: 36px 32px; text-align: center; }
    .title { font-size: 22px; font-weight: 700; color: #09090b; margin: 0 0 12px 0; }
    .description { font-size: 14px; line-height: 1.6; color: #52525b; margin: 0 0 24px 0; }
    .code-box { background-color: #f4f4f5; border: 2px dashed #d4d4d8; border-radius: 18px; padding: 22px 16px; margin: 24px 0; text-align: center; }
    .code-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #71717a; margin-bottom: 8px; }
    .code-number { font-size: 40px; font-weight: 900; letter-spacing: 8px; color: #09090b; font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; }
    .instruction-ar { direction: rtl; font-size: 13px; line-height: 1.6; color: #71717a; margin-top: 16px; border-top: 1px solid #f4f4f5; padding-top: 16px; }
    .footer { background-color: #fafafa; border-top: 1px solid #f4f4f5; padding: 24px; text-align: center; font-size: 11px; color: #a1a1aa; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin: 0 auto; display: block;">
          <path d="M12 2C7.03 2 3 6.03 3 11c0 3.5 2.5 7.5 9 11 6.5-3.5 9-7.5 9-11 0-4.97-4.03-9-9-9z"></path>
          <circle cx="8.5" cy="10.5" r="2.5"></circle>
          <circle cx="15.5" cy="10.5" r="2.5"></circle>
          <path d="M12 14v2"></path>
        </svg>
        <h1 class="brand-title">GAT Prep</h1>
        <p class="brand-subtitle">Saudi Qiyas General Aptitude Test Excellence Platform</p>
      </div>
      <div class="content">
        <h2 class="title">Verify Your Email Address</h2>
        <p class="description">
          Enter this 6-digit confirmation code on the GAT Prep verification screen to activate your account and start your practice session.
        </p>
        <div class="code-box">
          <div class="code-label">Verification Code</div>
          <div class="code-number">{{ .Token }}</div>
        </div>
        <p style="font-size: 12px; color: #71717a; margin-top: 12px;">
          This code is valid for <strong>10 minutes</strong>. Do not share this code with anyone.
        </p>
        <div class="instruction-ar">
          أدخل رمز التحقق المكون من 6 أرقام لتأكيد حسابك في منصة <strong>علوي للقدرات</strong> والوصول الفوري لبنك الأسئلة واختبارات المحاكاة.
        </div>
      </div>
      <div class="footer">
        &copy; 2026 GAT Prep. All rights reserved.<br>
        If you did not request this verification code, please ignore this email.
      </div>
    </div>
  </div>
</body>
</html>`;

export default function AdminPage() {
  const { questions, importQuestions, deleteQuestion, resetToDefault } = useQuestionStore();
  const { lessons, addLesson, importLessons, deleteLesson, resetLessons } = useLessonStore();

  const [activeTab, setActiveTab] = useState<'import' | 'lessons' | 'prompts' | 'backend' | 'users' | 'reports'>('import');
  
  // Admin Clearance Authentication State
  const [isAdminAuth, setIsAdminAuth] = useState<boolean | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Student Directory State
  const [userList, setUserList] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // Question Reports State
  const [reportList, setReportList] = useState<any[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportFilter, setReportFilter] = useState<'all' | 'pending' | 'resolved'>('all');

  // Check admin authorization on load
  useEffect(() => {
    async function checkAdminClearance() {
      try {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          setIsAdminAuth(false);
          setAuthChecking(false);
          return;
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsAdminAuth(false);
          setAuthChecking(false);
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', user.id)
          .single();

        setIsAdminAuth(Boolean(profile?.is_admin));
      } catch {
        setIsAdminAuth(false);
      } finally {
        setAuthChecking(false);
      }
    }
    checkAdminClearance();
    fetchReports();
  }, []);

  const fetchStudentUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    setUsersError('');
    try {
      const supabase = getSupabaseBrowserClient();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      const res = await fetch('/api/admin/users', { headers: session ? { Authorization: `Bearer ${session.access_token}` } : {}, cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setUserList(data.users || []);
      } else {
        throw new Error(data.error || 'Unable to load student statistics.');
      }
    } catch (error) {
      setUsersError(error instanceof Error ? error.message : 'Unable to load student statistics.');
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab !== 'users' || !isAdminAuth) return;
    const interval = window.setInterval(() => { void fetchStudentUsers(); }, 30000);
    return () => window.clearInterval(interval);
  }, [activeTab, isAdminAuth, fetchStudentUsers]);

  const handleToggleAdminRole = async (targetUserId: string, currentAdminStatus: boolean) => {
    try {
      const session = (await getSupabaseBrowserClient()?.auth.getSession())?.data.session;
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}) },
        body: JSON.stringify({ userId: targetUserId, isAdmin: !currentAdminStatus }),
      });
      const data = await res.json();
      if (data.success) {
        fetchStudentUsers();
        setSuccessMessage('Updated administrative role successfully.');
      } else {
        setParseError(data.error || 'Failed to update admin role.');
      }
    } catch (err: any) {
      setParseError(err.message);
    }
  };

  const fetchReports = async () => {
    setIsLoadingReports(true);
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      if (data.success) {
        setReportList(data.reports || []);
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingReports(false);
    }
  };

  const handleToggleReportStatus = async (reportId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'resolved' ? 'pending' : 'resolved';
    try {
      const res = await fetch('/api/reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId, status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setReportList((prev) =>
          prev.map((r) => (r.id === reportId ? { ...r, status: nextStatus } : r))
        );
        setSuccessMessage(`Report marked as ${nextStatus}!`);
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    } catch (err: any) {
      setParseError(err.message || 'Failed to update report status.');
    }
  };

  // Question Mass-Ingest State
  const [jsonText, setJsonText] = useState<string>(SAMPLE_QUESTIONS_BATCH_JSON);
  const [parseError, setParseError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<'questions' | 'lessons' | 'email' | null>(null);

  // AI Lesson Ingestion State
  const [lessonJsonInput, setLessonJsonInput] = useState<string>(SAMPLE_AI_LESSON_JSON);
  const [lessonMode, setLessonMode] = useState<'ai_json' | 'manual_builder'>('ai_json');

  // Manual Lesson Form State
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonId, setLessonId] = useState('lesson-custom-1');
  const [lessonTitle, setLessonTitle] = useState('Circle Theorems & Arc Inscriptions');
  const [lessonCategory, setLessonCategory] = useState<'Quantitative' | 'Verbal'>('Quantitative');
  const [lessonChapter, setLessonChapter] = useState('Geometry & Shapes');
  const [lessonReadTime, setLessonReadTime] = useState('5 Min Read');
  const [lessonSummary, setLessonSummary] = useState('Master central angles, inscribed angles, tangent-radius orthogonality, and arc length proportions for Qiyas.');
  const [lessonSectionTitle, setLessonSectionTitle] = useState('1. Inscribed Angle vs Central Angle Theorem');
  const [lessonSectionText, setLessonSectionText] = useState('An angle inscribed in a circle with its vertex on the circumference is always half the measure of the central angle that subtends the same intercepted arc.');
  const [lessonLatex, setLessonLatex] = useState('$$\\text{Inscribed Angle} = \\frac{1}{2} \\times \\text{Central Angle}$$');
  const [lessonTakeaway, setLessonTakeaway] = useState('Shortcut Rule: If a central angle is 80°, any inscribed angle intercepting that exact same arc is guaranteed to be 40°.');
  
  // Quiz Check Form State
  const [quizQuestion, setQuizQuestion] = useState('A central angle subtends an arc of 70°. What is the measure of an inscribed angle that subtends the same arc?');
  const [quizOptA, setQuizOptA] = useState('35°');
  const [quizOptB, setQuizOptB] = useState('70°');
  const [quizOptC, setQuizOptC] = useState('140°');
  const [quizOptD, setQuizOptD] = useState('20°');
  const [quizCorrectIdx, setQuizCorrectIdx] = useState(0);
  const [quizExplanation, setQuizExplanation] = useState('By the Inscribed Angle Theorem, the inscribed angle is half of the central angle: 70° / 2 = 35°.');

  // Live In-Admin Lesson Viewer Preview State
  const [previewTestAnswer, setPreviewTestAnswer] = useState<number | null>(null);
  const [viewedLesson, setViewedLesson] = useState<LessonArticle | null>(lessons[0] || null);

  // Backend Sync & Discord Bot State (Preloaded Channel Configuration)
  const DISCORD_CHANNEL_PRESETS = {
    qotd: { id: '1557784291516092517', name: 'QOTD Channel', preloaded: true, badge: 'Preloaded' },
    announcements: { id: '1557802088350752898', name: 'Announcements', preloaded: true, badge: 'Preloaded' },
    top_scorers: { id: '1557804813176017007', name: 'Top Scorers', preloaded: false, badge: 'Manual Safety Only' },
  };

  const [discordWebhookUrl, setDiscordWebhookUrl] = useState<string>('');
  const [discordBotToken, setDiscordBotToken] = useState<string>('');
  const [discordChannelId, setDiscordChannelId] = useState<string>('1557784291516092517');
  const [discordChannelPreset, setDiscordChannelPreset] = useState<'qotd' | 'announcements' | 'top_scorers' | 'custom'>('qotd');
  const [discordCredType, setDiscordCredType] = useState<'webhook' | 'bot_token'>('bot_token');
  const [discordAnnouncementTitle, setDiscordAnnouncementTitle] = useState<string>('Official GAT Practice Update');
  const [discordAnnouncementContent, setDiscordAnnouncementContent] = useState<string>('New Quantitative and Verbal practice drills have been added to the CBT arena!');
  const [customMessageTitle, setCustomMessageTitle] = useState<string>('Platform Notice');
  const [customMessageContent, setCustomMessageContent] = useState<string>('');
  const [customSafetyConfirmed, setCustomSafetyConfirmed] = useState<boolean>(false);
  const [topScorersSafetyConfirmed, setTopScorersSafetyConfirmed] = useState<boolean>(false);
  const [discordBroadcastsList, setDiscordBroadcastsList] = useState<any[]>([]);
  const [isSyncingQuestions, setIsSyncingQuestions] = useState(false);
  const [isSyncingLessons, setIsSyncingLessons] = useState(false);
  const [isFiringDiscord, setIsFiringDiscord] = useState(false);
  const [selectedDiscordQId, setSelectedDiscordQId] = useState<string>('');

  useEffect(() => {
    try {
      const savedWebhook = localStorage.getItem('alawigat_discord_webhook');
      if (savedWebhook) setDiscordWebhookUrl(savedWebhook);
      const savedBotToken = localStorage.getItem('alawigat_discord_bot_token');
      if (savedBotToken) setDiscordBotToken(savedBotToken);
      const savedChannel = localStorage.getItem('alawigat_discord_channel_id');
      if (savedChannel) {
        setDiscordChannelId(savedChannel);
        if (savedChannel === '1557784291516092517') setDiscordChannelPreset('qotd');
        else if (savedChannel === '1557802088350752898') setDiscordChannelPreset('announcements');
        else if (savedChannel === '1557804813176017007') setDiscordChannelPreset('top_scorers');
        else setDiscordChannelPreset('custom');
      } else {
        setDiscordChannelId('1557784291516092517');
        setDiscordChannelPreset('qotd');
      }
      const savedCredType = localStorage.getItem('alawigat_discord_cred_type');
      if (savedCredType === 'webhook' || savedCredType === 'bot_token') setDiscordCredType(savedCredType);

      if (questions.length > 0 && !selectedDiscordQId) {
        setSelectedDiscordQId(questions[0].id);
      }
    } catch {}
    fetchDiscordBroadcasts();
  }, [questions, selectedDiscordQId]);

  const fetchDiscordBroadcasts = async () => {
    try {
      const res = await fetch('/api/discord/broadcast');
      const data = await res.json();
      if (data.success) {
        setDiscordBroadcastsList(data.broadcasts || []);
      }
    } catch {}
  };

  const handleSaveDiscordCredentials = (field: 'webhook' | 'botToken' | 'channelId' | 'credType', value: string) => {
    try {
      if (field === 'webhook') {
        setDiscordWebhookUrl(value);
        localStorage.setItem('alawigat_discord_webhook', value);
      } else if (field === 'botToken') {
        setDiscordBotToken(value);
        localStorage.setItem('alawigat_discord_bot_token', value);
      } else if (field === 'channelId') {
        setDiscordChannelId(value);
        localStorage.setItem('alawigat_discord_channel_id', value);
      } else if (field === 'credType') {
        setDiscordCredType(value as any);
        localStorage.setItem('alawigat_discord_cred_type', value);
      }
    } catch {}
  };

  // 1. MASS QUESTION INGESTION (ATOMIC DEDUPLICATED IMPORT)
  const handleMassIngestQuestions = () => {
    setParseError(null);
    setSuccessMessage(null);

    try {
      const parsed = JSON.parse(jsonText);

      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && (parsed.contentSections || parsed.interactiveCheck)) {
        addLesson(parsed as LessonArticle);
        setSuccessMessage(`Detected and published AI Lesson Article "${parsed.title || 'Untitled'}"! Switch to "AI Lessons Studio" to view.`);
        return;
      }

      const rawList = Array.isArray(parsed) ? parsed : [parsed];
      const validQuestions: GATQuestion[] = [];

      for (const item of rawList) {
        if (item && typeof item === 'object' && (item.id || item._id) && (item.prompt || item.context || item.question)) {
          try {
            const normalized = normalizeQuestion(item);
            validQuestions.push(normalized);
          } catch {
            // skip malformed entries
          }
        }
      }

      if (validQuestions.length === 0) {
        setParseError('No valid questions found in JSON. Each question must include "id", "prompt", "type", and "options".');
        return;
      }

      const res = importQuestions(validQuestions);
      setSuccessMessage(
        `Successfully mass-added ${res.count} question(s) to Question Bank! (Bank now contains ${questions.length + res.count} total questions).`
      );
    } catch (err: any) {
      setParseError(err.message || 'Invalid JSON format. Check brackets and quotes.');
    }
  };

  // 2. AI LESSON JSON INGESTION & PUBLISHING
  const handleIngestAILessonJSON = () => {
    setParseError(null);
    setSuccessMessage(null);

    try {
      const parsed = JSON.parse(lessonJsonInput);

      if (Array.isArray(parsed)) {
        const validLessons: LessonArticle[] = parsed
          .filter((l) => l.id && l.title && l.category)
          .map(sanitizeLessonArticle);
        if (validLessons.length === 0) {
          setParseError('Array contained no valid lesson articles with required id, title, and category fields.');
          return;
        }
        const res = importLessons(validLessons);
        setViewedLesson(validLessons[0]);
        setSuccessMessage(`Successfully mass-imported and published ${res.count} AI Lesson Articles to Foundation Library!`);
      } else if (parsed && typeof parsed === 'object') {
        if (!parsed.title || !parsed.category) {
          setParseError('Lesson article requires at least a "title" and "category" (Quantitative or Verbal).');
          return;
        }
        const article: LessonArticle = sanitizeLessonArticle({
          id: parsed.id || `lesson-${Date.now()}`,
          title: parsed.title,
          category: parsed.category === 'Verbal' ? 'Verbal' : 'Quantitative',
          readingTime: parsed.readingTime || '5 Min Read',
          summary: parsed.summary || 'Comprehensive concept tutorial.',
          contentSections: parsed.contentSections || [
            {
              heading: '1. Overview',
              bodyText: parsed.summary || 'Lesson content.',
              latexFormula: parsed.latexFormula,
              keyTakeaway: parsed.keyTakeaway
            }
          ],
          interactiveCheck: parsed.interactiveCheck || {
            question: 'Self-assessment check for this lesson:',
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            correctIndex: 0,
            explanation: 'Concept explanation.'
          }
        });

        addLesson(article);
        setViewedLesson(article);
        setSuccessMessage(`Successfully published AI Lesson Article "${article.title}" to Foundation Library!`);
      } else {
        setParseError('Unrecognized lesson format. Please paste valid JSON object matching the template.');
      }
    } catch (err: any) {
      setParseError(err.message || 'Invalid Lesson JSON format. Check quotes and commas.');
    }
  };

  // Load lesson into both Interactive Form and AI JSON Ingestion Box for editing
  const handleLoadLessonForEdit = (lesson: LessonArticle) => {
    setEditingLessonId(lesson.id);
    setLessonId(lesson.id);
    setLessonTitle(lesson.title);
    setLessonCategory(lesson.category);
    setLessonChapter(lesson.chapter || (lesson.category === 'Verbal' ? 'Verbal Reasoning' : 'Geometry & Shapes'));
    setLessonReadTime(lesson.readingTime || '5 Min Read');
    setLessonSummary(lesson.summary || '');

    if (lesson.contentSections && lesson.contentSections.length > 0) {
      const sec1 = lesson.contentSections[0];
      setLessonSectionTitle(sec1.heading || '');
      setLessonSectionText(sec1.bodyText || '');
      setLessonLatex(sec1.latexFormula || '');
      setLessonTakeaway(sec1.keyTakeaway || '');
    }

    if (lesson.interactiveCheck) {
      setQuizQuestion(lesson.interactiveCheck.question || '');
      setQuizOptA(lesson.interactiveCheck.options?.[0] || '');
      setQuizOptB(lesson.interactiveCheck.options?.[1] || '');
      setQuizOptC(lesson.interactiveCheck.options?.[2] || '');
      setQuizOptD(lesson.interactiveCheck.options?.[3] || '');
      setQuizCorrectIdx(lesson.interactiveCheck.correctIndex || 0);
      setQuizExplanation(lesson.interactiveCheck.explanation || '');
    }

    // Populate AI JSON box with formatted code
    setLessonJsonInput(JSON.stringify(lesson, null, 2));
    setViewedLesson(lesson);
    setSuccessMessage(`Loaded "${lesson.title}" for editing. Update in form or JSON box below!`);
  };

  const handleCancelLessonEdit = () => {
    setEditingLessonId(null);
    setLessonId(`lesson-${Date.now()}`);
    setSuccessMessage(null);
  };

  // 3. MANUAL LESSON FORM PUBLISHING
  const handlePublishManualLesson = () => {
    const article: LessonArticle = sanitizeLessonArticle({
      id: editingLessonId || lessonId.trim() || `lesson-${Date.now()}`,
      title: lessonTitle.trim() || 'Untitled Lesson',
      category: lessonCategory,
      chapter: lessonChapter.trim() || (lessonCategory === 'Verbal' ? 'Verbal Reasoning' : 'Geometry & Shapes'),
      readingTime: lessonReadTime.trim() || '5 Min Read',
      summary: lessonSummary.trim(),
      contentSections: [
        {
          heading: lessonSectionTitle.trim() || '1. Core Concept',
          bodyText: lessonSectionText.trim(),
          latexFormula: lessonLatex.trim() || undefined,
          keyTakeaway: lessonTakeaway.trim() || undefined
        }
      ],
      interactiveCheck: {
        question: quizQuestion.trim(),
        options: [quizOptA.trim(), quizOptB.trim(), quizOptC.trim(), quizOptD.trim()],
        correctIndex: quizCorrectIdx,
        explanation: quizExplanation.trim()
      }
    });

    addLesson(article);
    setViewedLesson(article);
    if (editingLessonId) {
      setSuccessMessage(`Successfully updated lesson "${article.title}" in Foundation Library!`);
      setEditingLessonId(null);
    } else {
      setSuccessMessage(`Published custom article "${article.title}" to Foundation Library!`);
    }
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // 4. BACKEND SUPABASE SYNC HANDLERS
  const handlePushQuestionsToSupabase = async () => {
    setIsSyncingQuestions(true);
    setParseError(null);
    setSuccessMessage(null);

    try {
      const supabase = getSupabaseBrowserClient();
      let authHeader = '';
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          authHeader = `Bearer ${session.access_token}`;
        }
      }

      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeader ? { Authorization: authHeader } : {}),
        },
        body: JSON.stringify(questions),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || 'Failed to sync questions to Supabase');
      }

      setSuccessMessage(`✅ Successfully synced ${data.syncedCount || questions.length} questions to Supabase Cloud!`);
    } catch (err: any) {
      setParseError(`Supabase Question Sync: ${err.message}`);
    } finally {
      setIsSyncingQuestions(false);
    }
  };

  const handlePullQuestionsFromSupabase = async () => {
    setIsSyncingQuestions(true);
    setParseError(null);
    setSuccessMessage(null);

    try {
      const res = await fetch('/api/questions');
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch questions from Supabase');
      }

      if (Array.isArray(data.data) && data.data.length > 0) {
        importQuestions(data.data);
        setSuccessMessage(`✅ Downloaded and merged ${data.data.length} questions from Supabase Cloud!`);
      } else {
        setSuccessMessage('Cloud returned 0 questions. Local bank remains active.');
      }
    } catch (err: any) {
      setParseError(`Supabase Cloud Fetch: ${err.message}`);
    } finally {
      setIsSyncingQuestions(false);
    }
  };

  const handlePushLessonsToSupabase = async () => {
    setIsSyncingLessons(true);
    setParseError(null);
    setSuccessMessage(null);

    try {
      const supabase = getSupabaseBrowserClient();
      let authHeader = '';
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          authHeader = `Bearer ${session.access_token}`;
        }
      }

      const res = await fetch('/api/lessons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeader ? { Authorization: authHeader } : {}),
        },
        body: JSON.stringify(lessons),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || 'Failed to sync lessons to Supabase');
      }

      setSuccessMessage(`✅ Successfully synced ${data.syncedCount || lessons.length} lessons to Supabase Cloud!`);
    } catch (err: any) {
      setParseError(`Supabase Lesson Sync: ${err.message}`);
    } finally {
      setIsSyncingLessons(false);
    }
  };

  const handlePullLessonsFromSupabase = async () => {
    setIsSyncingLessons(true);
    setParseError(null);
    setSuccessMessage(null);

    try {
      const res = await fetch('/api/lessons');
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch lessons from Supabase');
      }

      if (Array.isArray(data.data) && data.data.length > 0) {
        importLessons(data.data);
        setSuccessMessage(`✅ Downloaded and merged ${data.data.length} lessons from Supabase Cloud!`);
      } else {
        setSuccessMessage('Cloud returned 0 lessons. Local library remains active.');
      }
    } catch (err: any) {
      setParseError(`Supabase Lesson Fetch: ${err.message}`);
    } finally {
      setIsSyncingLessons(false);
    }
  };

  // 5. DISCORD BOT / APPLICATION TRIGGER HANDLERS
  const handleFireDiscordAction = async (
    action: 'test_ping' | 'daily_question' | 'random_question' | 'custom_question' | 'announcement' | 'leaderboard' | 'custom_message'
  ) => {
    setIsFiringDiscord(true);
    setParseError(null);
    setSuccessMessage(null);

    try {
      if (action === 'custom_message') {
        if (!customMessageContent.trim()) {
          throw new Error('Please enter message content for your custom community message.');
        }
        if (!customSafetyConfirmed) {
          throw new Error('Safety verification required: please check the safety confirmation box before broadcasting.');
        }
      }

      if (action === 'leaderboard' && (discordChannelPreset === 'top_scorers' || discordChannelId === '1557804813176017007')) {
        if (!topScorersSafetyConfirmed) {
          throw new Error('Top Scorers channel (1557804813176017007) is not preloaded by default to protect student privacy. Please toggle the Top Scorers Safety Confirmation to authorize this broadcast.');
        }
      }

      const res = await fetch('/api/discord/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          webhookUrl: discordWebhookUrl.trim() || undefined,
          botToken: discordBotToken.trim() || undefined,
          channelId: discordChannelId.trim() || undefined,
          channelType: discordChannelPreset,
          questionId: action === 'custom_question' ? selectedDiscordQId : undefined,
          title: action === 'custom_message' ? customMessageTitle : discordAnnouncementTitle,
          content: action === 'custom_message' ? customMessageContent : discordAnnouncementContent,
          safetyConfirmed: action === 'custom_message' ? customSafetyConfirmed : topScorersSafetyConfirmed,
          confirmTopScorers: topScorersSafetyConfirmed,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to dispatch to Discord');
      }

      setSuccessMessage(`🚀 ${data.message || 'Discord broadcast successfully dispatched!'}`);
      if (action === 'custom_message') {
        setCustomMessageContent('');
        setCustomSafetyConfirmed(false);
      }
      fetchDiscordBroadcasts();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setParseError(`Discord Dispatch Error: ${err.message}`);
    } finally {
      setIsFiringDiscord(false);
    }
  };

  const handleCopyPrompt = (type: 'questions' | 'lessons' | 'email', text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPrompt(type);
    setTimeout(() => setCopiedPrompt(null), 2000);
  };

  const previewDiscordQ = questions.find((q) => q.id === selectedDiscordQId) || questions[0];

  if (authChecking) {
    return (
      <AppShell>
        <div className="min-h-[70vh] flex items-center justify-center text-xs font-semibold text-zinc-400">
          <RefreshCw className="w-4 h-4 animate-spin mr-2" />
          Verifying administrator clearance...
        </div>
      </AppShell>
    );
  }

  if (!isAdminAuth) {
    return (
      <AppShell>
        <div className="min-h-[75vh] flex items-center justify-center p-4">
          <div className="max-w-md w-full nb-card-accent rounded-2xl p-8 sm:p-10 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-sm">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-900 text-[11px] font-bold">
                Access Restricted
              </span>
              <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
                Administrator Clearance Required
              </h1>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                The Curriculum Administration Console and Student Roster are restricted to authorized administrators. Your session does not have administrative clearance.
              </p>
            </div>
            <div className="space-y-2 pt-2">
              <Link
                href="/login"
                className="w-full py-3 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-colors tactile-press"
              >
                <span>Sign In as Admin</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex-1 bg-[var(--bg-primary)] nb-grid min-h-screen text-[var(--text-primary)] font-sans pb-16">
        
        {/* Top Header */}
        <div className="bg-[var(--bg-primary)] border-b-2 border-[var(--ink-border)] px-4 sm:px-8 py-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--accent)] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] text-[#0D120F] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-[#0D120F]" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
                  Admin & Curriculum Ingestion Studio
                </h1>
                <p className="text-xs text-[var(--text-muted)] font-medium mt-0.5">
                  Mass Question Ingestion, AI Lessons, Supabase Cloud & Discord Daily Bot
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] px-3.5 py-1.5 rounded-xl text-xs font-semibold">
                <span className="text-[var(--text-muted)]">Live Questions: </span>
                <span className="text-[var(--text-primary)] font-bold font-mono">{questions.length}</span>
              </div>

              <div className="bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] px-3.5 py-1.5 rounded-xl text-xs font-semibold">
                <span className="text-[var(--text-muted)]">Live Lessons: </span>
                <span className="text-[var(--text-primary)] font-bold font-mono">{lessons.length}</span>
              </div>

              <Link
                href="/foundation"
                className="px-3.5 py-1.5 rounded-xl nb-btn bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] text-xs font-bold transition-colors shadow-2xs flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Foundation Library &rarr;</span>
              </Link>

              <Link
                href="/practice"
                className="px-3.5 py-1.5 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black text-xs font-bold transition-colors shadow-xs"
              >
                Practice Drill &rarr;
              </Link>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="max-w-7xl mx-auto pt-6 flex items-center gap-2 text-xs font-bold overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab('import')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all shrink-0 ${
                activeTab === 'import'
                  ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-2 border-[var(--ink-border)]'
              }`}
            >
              <ListPlus className="w-4 h-4" />
              <span>Mass Question Adder ({questions.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('lessons')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all shrink-0 ${
                activeTab === 'lessons'
                  ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-2 border-[var(--ink-border)]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>AI Lesson Adder & Viewer ({lessons.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('backend')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all shrink-0 ${
                activeTab === 'backend'
                  ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-2 border-[var(--ink-border)]'
              }`}
            >
              <DiscordBrandIcon className="w-5 h-5" />
              <span>Supabase Cloud & Discord Bot</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('prompts')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all shrink-0 ${
                activeTab === 'prompts'
                  ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-2 border-[var(--ink-border)]'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>AI Prompt Structures</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('users');
                fetchStudentUsers();
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all shrink-0 ${
                activeTab === 'users'
                  ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-2 border-[var(--ink-border)]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Student Directory & Data</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('reports');
                fetchReports();
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all shrink-0 ${
                activeTab === 'reports'
                  ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                  : 'bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-2 border-[var(--ink-border)]'
              }`}
            >
              <Flag className={`w-4 h-4 ${reportList.some(r => r.status === 'pending') ? 'text-rose-500' : 'text-[var(--text-muted)]'}`} />
              <span>Question Reports ({reportList.filter(r => r.status === 'pending').length} pending)</span>
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4">
          {successMessage && (
            <div className="p-4 rounded-2xl bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[4px_4px_0px_#0D120F] text-xs font-extrabold flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0D120F] shrink-0" />
                <span>{successMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessMessage(null)}
                className="text-[#0D120F] hover:opacity-70 font-black text-xs px-2 py-0.5"
              >
                ✕
              </button>
            </div>
          )}

          {parseError && (
            <div className="p-4 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] border-2 border-[var(--danger)] shadow-[4px_4px_0px_var(--danger)] text-xs font-extrabold flex items-center justify-between gap-3 mt-2">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                <span>{parseError}</span>
              </div>
              <button
                type="button"
                onClick={() => setParseError(null)}
                className="text-[var(--danger)] hover:opacity-70 font-black text-xs px-2 py-0.5 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* TAB 1: MASS QUESTION ADDER & DIRECTORY */}
        {activeTab === 'import' && (
          <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              
              {/* Left Side: Mass JSON Input Area */}
              <div className="nb-card rounded-2xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-primary)]">Mass Question Ingestion Studio</h2>
                    <p className="text-xs text-[var(--text-muted)]">Paste 1, 10, 50, or 100+ questions simultaneously in JSON array</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setJsonText(SAMPLE_QUESTIONS_BATCH_JSON)}
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold px-2.5 py-1 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors"
                  >
                    Load Batch Sample
                  </button>
                </div>

                <textarea
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  rows={18}
                  className="w-full p-4 rounded-2xl bg-[#0D120F] text-zinc-100 font-mono text-xs leading-relaxed border border-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-700"
                  placeholder="Paste GAT Questions JSON array [ {...}, {...} ] here..."
                />

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleMassIngestQuestions}
                    className="flex-1 py-3.5 rounded-2xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.98]"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Mass-Add Questions into Bank</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePushQuestionsToSupabase}
                    disabled={isSyncingQuestions}
                    className="px-4 py-3.5 rounded-2xl bg-[var(--panel-subtle)] hover:bg-[var(--accent-soft)] text-[var(--text-primary)] border-2 border-[var(--ink-border)] font-bold text-xs flex items-center gap-1.5 transition-colors shrink-0"
                    title="Push Questions to Supabase Cloud"
                  >
                    <Cloud className="w-4 h-4" />
                    <span>{isSyncingQuestions ? 'Syncing...' : 'Sync to Cloud'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={resetToDefault}
                    className="px-4 py-3.5 rounded-2xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] font-semibold text-xs transition-colors shrink-0"
                    title="Reset to default questions"
                  >
                    Reset Defaults
                  </button>
                </div>
              </div>

              {/* Right Side: Active Question Bank Directory */}
              <div className="nb-card rounded-2xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-primary)]">Active Question Bank</h2>
                    <p className="text-xs text-[var(--text-muted)]">Persisted locally & ready for cloud sync</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-[var(--text-primary)] bg-zinc-100 px-2.5 py-1 rounded-lg">
                    {questions.length} Questions
                  </span>
                </div>

                <div className="max-h-[500px] overflow-y-auto space-y-3 custom-scrollbar pr-1">
                  {questions.map((q, idx) => (
                    <div key={q.id || idx} className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-2 text-xs hover:border-zinc-300 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[var(--text-primary)]">{q.id}</span>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-zinc-200 text-zinc-800 text-[10px] font-bold uppercase">
                            {q.topic || q.category}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-zinc-100 text-[var(--text-muted)] text-[10px] font-mono">
                            Key: {q.correctOption}
                          </span>
                          <button
                            type="button"
                            onClick={() => q.id && deleteQuestion(q.id)}
                            className="text-zinc-400 hover:text-rose-600 p-1 transition-colors"
                            title="Delete question"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-zinc-700 line-clamp-2">
                        <MathText text={q.prompt || (q as any).context || ''} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: AI LESSON ADDER & VIEWER */}
        {activeTab === 'lessons' && (
          <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in duration-200">
            
            {/* Mode Switcher */}
            <div className="flex items-center justify-between nb-card p-3 rounded-2xl shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLessonMode('ai_json')}
                  className={`px-4 py-2 rounded-xl transition-all ${
                    lessonMode === 'ai_json'
                      ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                      : 'bg-[var(--panel-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-2 border-[var(--ink-border)]'
                  }`}
                >
                  AI Lesson JSON Quick Ingest
                </button>
                <button
                  type="button"
                  onClick={() => setLessonMode('manual_builder')}
                  className={`px-4 py-2 rounded-xl transition-all ${
                    lessonMode === 'manual_builder'
                      ? 'bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                      : 'bg-[var(--panel-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border-2 border-[var(--ink-border)]'
                  }`}
                >
                  Interactive Form Builder
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-[var(--text-muted)] font-semibold hidden sm:inline">Active Library:</span>
                <span className="font-mono font-bold text-[var(--text-primary)]">{lessons.length} Articles</span>
                <button
                  type="button"
                  onClick={handlePushLessonsToSupabase}
                  disabled={isSyncingLessons}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 font-bold flex items-center gap-1.5 transition-colors ml-2"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{isSyncingLessons ? 'Syncing...' : 'Sync to Cloud'}</span>
                </button>
                <Link
                  href="/foundation"
                  className="px-3 py-1.5 rounded-xl bg-[var(--panel-subtle)] hover:bg-[var(--accent-soft)] text-[var(--text-primary)] border-2 border-[var(--ink-border)] font-bold flex items-center gap-1 transition-colors"
                >
                  <span>Student View</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Adder / Ingester (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                
                {lessonMode === 'ai_json' ? (
                  /* AI JSON QUICK INGEST */
                  <div className="nb-card rounded-2xl p-6 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                      <div>
                        <h2 className="text-base font-bold text-[var(--text-primary)]">AI Lesson Ingestion Box</h2>
                        <p className="text-xs text-[var(--text-muted)]">Paste AI-generated Lesson JSON (single object or array)</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLessonJsonInput(SAMPLE_AI_LESSON_JSON)}
                        className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold px-2.5 py-1 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors"
                      >
                        Load Sample Lesson
                      </button>
                    </div>

                    <textarea
                      value={lessonJsonInput}
                      onChange={(e) => setLessonJsonInput(e.target.value)}
                      rows={16}
                      className="w-full p-4 rounded-2xl bg-[#0D120F] text-zinc-100 font-mono text-xs leading-relaxed border border-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-700"
                      placeholder="Paste AI Lesson JSON here..."
                    />

                    <button
                      type="button"
                      onClick={handleIngestAILessonJSON}
                      className="w-full py-3.5 rounded-2xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.98]"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>Ingest & Publish Lesson to Foundation</span>
                    </button>
                  </div>
                ) : (
                  /* INTERACTIVE FORM BUILDER */
                  <div className="nb-card rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs">
                    {/* Editing Banner */}
                    {editingLessonId && (
                      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2">
                          <Edit3 className="w-4 h-4 text-amber-600" />
                          <span className="font-bold">Currently Editing Existing Lesson: {lessonTitle}</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCancelLessonEdit}
                          className="px-3 py-1 rounded-xl bg-white border border-amber-300 font-bold hover:bg-amber-100 transition-colors"
                        >
                          Cancel Edit
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                      <div>
                        <h2 className="text-base font-bold text-[var(--text-primary)]">
                          {editingLessonId ? 'Edit Lesson Article' : 'Manual Article Builder'}
                        </h2>
                        <p className="text-xs text-[var(--text-muted)]">Craft step-by-step lessons with KaTeX math & quizzes</p>
                      </div>
                      <button
                        type="button"
                        onClick={handlePublishManualLesson}
                        className="px-4 py-2.5 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black text-xs font-bold flex items-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{editingLessonId ? 'Save & Update Lesson' : 'Publish Article'}</span>
                      </button>
                    </div>

                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                          <label className="font-bold text-zinc-700">Article Unique ID</label>
                          <input
                            type="text"
                            value={lessonId}
                            disabled={Boolean(editingLessonId)}
                            onChange={(e) => setLessonId(e.target.value)}
                            className="w-full p-3 rounded-xl border border-zinc-200 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900 disabled:bg-zinc-100"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="font-bold text-zinc-700">Category</label>
                          <select
                            value={lessonCategory}
                            onChange={(e) => setLessonCategory(e.target.value as any)}
                            className="w-full p-3 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900"
                          >
                            <option value="Quantitative">Quantitative</option>
                            <option value="Verbal">Verbal</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="font-bold text-zinc-700">Chapter / Folder</label>
                          <input
                            type="text"
                            value={lessonChapter}
                            onChange={(e) => setLessonChapter(e.target.value)}
                            placeholder="e.g. Geometry & Shapes"
                            className="w-full p-3 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2 space-y-1.5">
                          <label className="font-bold text-zinc-700">Article Title</label>
                          <input
                            type="text"
                            value={lessonTitle}
                            onChange={(e) => setLessonTitle(e.target.value)}
                            className="w-full p-3 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="font-bold text-zinc-700">Reading Time</label>
                          <input
                            type="text"
                            value={lessonReadTime}
                            onChange={(e) => setLessonReadTime(e.target.value)}
                            className="w-full p-3 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-zinc-700">Article Summary</label>
                        <textarea
                          value={lessonSummary}
                          onChange={(e) => setLessonSummary(e.target.value)}
                          rows={2}
                          className="w-full p-3 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900"
                        />
                      </div>

                      <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-3">
                        <div className="font-bold text-[var(--text-primary)] text-xs">Section 1: Content & Proof</div>
                        
                        <div className="space-y-1.5">
                          <label className="font-bold text-[var(--text-muted)]">Heading</label>
                          <input
                            type="text"
                            value={lessonSectionTitle}
                            onChange={(e) => setLessonSectionTitle(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="font-bold text-[var(--text-muted)]">Teaching Body</label>
                          <textarea
                            value={lessonSectionText}
                            onChange={(e) => setLessonSectionText(e.target.value)}
                            rows={3}
                            className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="font-bold text-[var(--text-muted)]">LaTeX Formula ($$...$$)</label>
                          <input
                            type="text"
                            value={lessonLatex}
                            onChange={(e) => setLessonLatex(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs font-mono text-[var(--text-primary)] bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="font-bold text-[var(--text-muted)]">Shortcut Rule / Takeaway</label>
                          <input
                            type="text"
                            value={lessonTakeaway}
                            onChange={(e) => setLessonTakeaway(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                          />
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-3">
                        <div className="font-bold text-[var(--text-primary)] text-xs">Self-Assessment Check Quiz</div>

                        <div className="space-y-1.5">
                          <label className="font-bold text-[var(--text-muted)]">Quiz Prompt</label>
                          <input
                            type="text"
                            value={quizQuestion}
                            onChange={(e) => setQuizQuestion(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={quizOptA}
                            onChange={(e) => setQuizOptA(e.target.value)}
                            placeholder="Option A"
                            className="p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                          />
                          <input
                            type="text"
                            value={quizOptB}
                            onChange={(e) => setQuizOptB(e.target.value)}
                            placeholder="Option B"
                            className="p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                          />
                          <input
                            type="text"
                            value={quizOptC}
                            onChange={(e) => setQuizOptC(e.target.value)}
                            placeholder="Option C"
                            className="p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                          />
                          <input
                            type="text"
                            value={quizOptD}
                            onChange={(e) => setQuizOptD(e.target.value)}
                            placeholder="Option D"
                            className="p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="font-bold text-[var(--text-muted)]">Correct Option Index</label>
                            <select
                              value={quizCorrectIdx}
                              onChange={(e) => setQuizCorrectIdx(Number(e.target.value))}
                              className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                            >
                              <option value={0}>Option A (Index 0)</option>
                              <option value={1}>Option B (Index 1)</option>
                              <option value={2}>Option C (Index 2)</option>
                              <option value={3}>Option D (Index 3)</option>
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="font-bold text-[var(--text-muted)]">Explanation</label>
                            <input
                              type="text"
                              value={quizExplanation}
                              onChange={(e) => setQuizExplanation(e.target.value)}
                              className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white"
                            />
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* Published Lessons Directory Table */}
                <div className="nb-card rounded-2xl p-6 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                    <div>
                      <h2 className="text-base font-bold text-[var(--text-primary)]">Published Lessons Directory</h2>
                      <p className="text-xs text-[var(--text-muted)]">Live articles available to students in Foundation</p>
                    </div>
                    <button
                      type="button"
                      onClick={resetLessons}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] font-semibold px-2 py-1"
                    >
                      Reset Defaults
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
                    {lessons.map((lesson) => {
                      const isSelected = viewedLesson?.id === lesson.id;
                      return (
                        <div
                          key={lesson.id}
                          className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                              : 'bg-zinc-50 hover:bg-zinc-100/80 text-[var(--text-primary)] border-[var(--ink-border)]'
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2 text-[10px] font-bold">
                              <span className={isSelected ? 'text-zinc-400' : 'text-[var(--text-muted)]'}>
                                {lesson.category}
                              </span>
                              <span>&bull;</span>
                              <span className={isSelected ? 'text-zinc-400' : 'text-[var(--text-muted)]'}>
                                {lesson.readingTime}
                              </span>
                            </div>
                            <div className="font-bold text-xs truncate">{lesson.title}</div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setViewedLesson(lesson);
                                setPreviewTestAnswer(null);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                                isSelected
                                  ? 'bg-[var(--card-bg)] text-[var(--text-primary)]'
                                  : 'bg-zinc-200 text-zinc-800 hover:bg-zinc-300'
                              }`}
                            >
                              View
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                handleLoadLessonForEdit(lesson);
                                setLessonMode('manual_builder');
                              }}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 transition-colors flex items-center gap-1"
                              title="Edit Lesson in Builder & JSON"
                            >
                              <Edit3 className="w-3 h-3 text-amber-700" />
                              <span>Edit</span>
                            </button>

                            <Link
                              href={`/foundation?id=${lesson.id}`}
                              className={`p-1.5 rounded-lg transition-colors ${
                                isSelected
                                  ? 'text-zinc-300 hover:text-white'
                                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                              }`}
                              title="Open in Foundation Library"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => deleteLesson(lesson.id)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                isSelected
                                  ? 'text-rose-400 hover:text-rose-300'
                                  : 'text-zinc-400 hover:text-rose-600'
                              }`}
                              title="Delete Lesson"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Right Column: AI LESSON VIEWER (5 cols, sticky) */}
              <div className="lg:col-span-5 nb-card rounded-2xl p-6 sm:p-7 space-y-6 shadow-xs sticky top-24">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <Eye className="w-4 h-4 text-zinc-700" />
                    <span>AI Lesson Viewer (Live)</span>
                  </div>
                  {viewedLesson && (
                    <Link
                      href={`/foundation?id=${viewedLesson.id}`}
                      className="text-[11px] font-bold text-[var(--text-primary)] hover:underline flex items-center gap-1"
                    >
                      <span>Open in Foundation</span>
                      <ChevronRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>

                {viewedLesson ? (
                  <div className="space-y-6 max-h-[700px] overflow-y-auto custom-scrollbar pr-1">
                    {/* Header Details */}
                    <div className="space-y-2 border-b border-zinc-100 pb-4">
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--text-muted)]">
                        <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-800 font-bold">
                          {viewedLesson.category}
                        </span>
                        <span>&bull;</span>
                        <span>{viewedLesson.readingTime}</span>
                      </div>
                      <h3 className="text-lg font-black text-[var(--text-primary)] leading-snug">
                        <MathText text={viewedLesson.title} />
                      </h3>
                      <div className="text-xs text-[var(--text-muted)] leading-relaxed">
                        <MathText text={viewedLesson.summary} />
                      </div>
                    </div>

                    {/* Content Sections */}
                    <div className="space-y-5">
                      {viewedLesson.contentSections?.map((sec, idx) => (
                        <div key={idx} className="space-y-2.5 border-b border-zinc-100 pb-4 last:border-0 last:pb-0">
                          <h4 className="font-bold text-xs text-[var(--text-primary)]">
                            <MathText text={sec.heading} />
                          </h4>
                          <div className="text-xs text-zinc-700 leading-relaxed">
                            <MathText text={sec.bodyText} />
                          </div>

                          {sec.latexFormula && (
                            <div className="p-3 rounded-xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] font-mono text-xs text-[var(--text-primary)] overflow-x-auto">
                              <MathText text={sec.latexFormula} />
                            </div>
                          )}

                          {sec.keyTakeaway && (
                            <div className="p-3 rounded-xl bg-zinc-900 text-white text-xs space-y-1">
                              <div className="text-[9px] uppercase font-bold text-zinc-400">Core Takeaway</div>
                              <div>
                                <MathText text={sec.keyTakeaway} />
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Interactive Quiz Check */}
                    {viewedLesson.interactiveCheck && (
                      <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-3">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                          <span>Interactive Check Preview</span>
                        </div>

                        <div className="text-xs text-zinc-800 font-medium">
                          <MathText text={viewedLesson.interactiveCheck.question} />
                        </div>

                        <div className="space-y-1.5">
                          {viewedLesson.interactiveCheck.options?.map((opt, oIdx) => {
                            const isCorrect = oIdx === viewedLesson.interactiveCheck.correctIndex;
                            const isUserSelected = previewTestAnswer === oIdx;

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => setPreviewTestAnswer(oIdx)}
                                className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors flex items-center justify-between ${
                                  previewTestAnswer === null
                                    ? 'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-200'
                                    : isUserSelected
                                    ? isCorrect
                                      ? 'bg-emerald-50 text-emerald-900 border-emerald-400 font-semibold'
                                      : 'bg-rose-50 text-rose-900 border-rose-400 font-semibold'
                                    : isCorrect
                                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                                    : 'bg-white text-zinc-400 border-zinc-200'
                                }`}
                              >
                                <span>
                                  <MathText text={opt} />
                                </span>
                                {previewTestAnswer !== null && isCorrect && (
                                  <span className="text-[10px] font-bold text-emerald-700">✓ Correct</span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {previewTestAnswer !== null && (
                          <div className="p-2.5 rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] text-[11px] text-[var(--text-muted)] leading-relaxed">
                            <span className="font-bold text-[var(--text-primary)]">Explanation: </span>
                            <MathText text={viewedLesson.interactiveCheck.explanation} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-xs text-zinc-400">
                    Select a lesson from the directory or ingest an article to view here.
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: BACKEND SUPABASE & DISCORD BOT STUDIO */}
        {activeTab === 'backend' && (
          <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              
              {/* Left Side: Supabase Cloud Data Layer */}
              <div className="nb-card rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white flex items-center justify-center">
                      <Cloud className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[var(--text-primary)]">Supabase Cloud Sync</h2>
                      <p className="text-xs text-[var(--text-muted)]">Database & Edge Synchronization</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                    REST API Ready
                  </span>
                </div>

                <div className="space-y-4 text-xs">
                  <p className="text-[var(--text-muted)] leading-relaxed">
                    Synchronize your local Question Bank and Foundation Lessons with your production Supabase database. All endpoints enforce typed JSON schemas and PostgreSQL constraints.
                  </p>

                  <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-3">
                    <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                      <span>Questions Bank Sync</span>
                      <span className="font-mono text-[var(--text-muted)]">{questions.length} items local</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handlePushQuestionsToSupabase}
                        disabled={isSyncingQuestions}
                        className="flex-1 py-2.5 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <UploadCloud className="w-4 h-4" />
                        <span>{isSyncingQuestions ? 'Pushing...' : 'Push to Supabase'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePullQuestionsFromSupabase}
                        disabled={isSyncingQuestions}
                        className="px-3.5 py-2.5 rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] hover:bg-zinc-100 text-zinc-800 font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <DownloadCloud className="w-4 h-4" />
                        <span>Pull</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-3">
                    <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                      <span>Foundation Lessons Sync</span>
                      <span className="font-mono text-[var(--text-muted)]">{lessons.length} articles local</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handlePushLessonsToSupabase}
                        disabled={isSyncingLessons}
                        className="flex-1 py-2.5 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <UploadCloud className="w-4 h-4" />
                        <span>{isSyncingLessons ? 'Pushing...' : 'Push to Supabase'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePullLessonsFromSupabase}
                        disabled={isSyncingLessons}
                        className="px-3.5 py-2.5 rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] hover:bg-zinc-100 text-zinc-800 font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <DownloadCloud className="w-4 h-4" />
                        <span>Pull</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-zinc-100 text-[var(--text-muted)] text-[11px] space-y-1">
                    <div className="font-bold text-zinc-800">Database Schema:</div>
                    <div>Schema definition available at <code>supabase/schema.sql</code>. Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env.local</code>.</div>
                  </div>
                </div>
              </div>

              {/* Right Side: Discord Application & Bot Studio */}
              <div className="nb-card rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#5865F2] text-white flex items-center justify-center shadow-xs">
                      <MessageSquare className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[var(--text-primary)]">Discord Bot & Application Studio</h2>
                      <p className="text-xs text-[var(--text-muted)]">Fire questions, leaderboards & announcements from Supabase</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleFireDiscordAction('test_ping')}
                    disabled={isFiringDiscord}
                    className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-[11px] font-bold text-zinc-700 flex items-center gap-1.5 transition-colors shadow-2xs disabled:opacity-50"
                  >
                    <Radio className={`w-3.5 h-3.5 text-emerald-500 ${isFiringDiscord ? 'animate-spin' : 'animate-pulse'}`} />
                    <span>Ping Bot</span>
                  </button>
                </div>

                <div className="space-y-4 text-xs">
                  {/* Credential Mode Selector */}
                  <div className="p-1 bg-zinc-100 rounded-xl flex gap-1 font-semibold text-[11px]">
                    <button
                      type="button"
                      onClick={() => handleSaveDiscordCredentials('credType', 'webhook')}
                      className={`flex-1 py-1.5 rounded-lg transition-colors ${
                        discordCredType === 'webhook' ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-2xs font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Webhook URL (Fastest)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveDiscordCredentials('credType', 'bot_token')}
                      className={`flex-1 py-1.5 rounded-lg transition-colors ${
                        discordCredType === 'bot_token' ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-2xs font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Bot Token & Channel ID
                    </button>
                  </div>

                  {discordCredType === 'webhook' ? (
                    <div className="space-y-1.5">
                      <label className="font-bold text-zinc-800">Discord Webhook URL</label>
                      <input
                        type="url"
                        value={discordWebhookUrl}
                        onChange={(e) => handleSaveDiscordCredentials('webhook', e.target.value)}
                        placeholder="https://discord.com/api/webhooks/123.../abc..."
                        className="w-full p-3 rounded-xl border border-zinc-200 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
                      />
                      <p className="text-[11px] text-zinc-400">
                        Create in Discord: Channel Settings &rarr; Integrations &rarr; Webhooks &rarr; Copy Webhook URL.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="font-bold text-zinc-800">Discord Bot Token</label>
                        <input
                          type="password"
                          value={discordBotToken}
                          onChange={(e) => handleSaveDiscordCredentials('botToken', e.target.value)}
                          placeholder="MTIzND..."
                          className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
                        />
                      </div>

                      {/* Preloaded Channel Selector */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="font-bold text-zinc-800">Preloaded Channel Configuration</label>
                          <span className="text-[10px] text-zinc-400">1-Click Channel Switch</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDiscordChannelPreset('qotd');
                              handleSaveDiscordCredentials('channelId', DISCORD_CHANNEL_PRESETS.qotd.id);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all ${
                              discordChannelId === DISCORD_CHANNEL_PRESETS.qotd.id
                                ? 'border-zinc-950 bg-zinc-900 text-white shadow-2xs'
                                : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs">🦉 QOTD</span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold">Preloaded</span>
                            </div>
                            <div className="text-[10px] font-mono opacity-80 mt-1 truncate">{DISCORD_CHANNEL_PRESETS.qotd.id}</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDiscordChannelPreset('announcements');
                              handleSaveDiscordCredentials('channelId', DISCORD_CHANNEL_PRESETS.announcements.id);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all ${
                              discordChannelId === DISCORD_CHANNEL_PRESETS.announcements.id
                                ? 'border-zinc-950 bg-zinc-900 text-white shadow-2xs'
                                : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs">📢 Announcements</span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-semibold">Preloaded</span>
                            </div>
                            <div className="text-[10px] font-mono opacity-80 mt-1 truncate">{DISCORD_CHANNEL_PRESETS.announcements.id}</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDiscordChannelPreset('top_scorers');
                              handleSaveDiscordCredentials('channelId', DISCORD_CHANNEL_PRESETS.top_scorers.id);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all ${
                              discordChannelId === DISCORD_CHANNEL_PRESETS.top_scorers.id
                                ? 'border-amber-600 bg-amber-950 text-amber-200 shadow-2xs'
                                : 'border-amber-200/80 bg-amber-50/60 hover:bg-amber-100/60 text-amber-900'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs">🏆 Top Scorers</span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 font-semibold">Not Preloaded</span>
                            </div>
                            <div className="text-[10px] font-mono opacity-80 mt-1 truncate">{DISCORD_CHANNEL_PRESETS.top_scorers.id}</div>
                          </button>
                        </div>
                      </div>

                      {/* Manual Channel ID Override */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-[var(--text-muted)]">Active Channel ID</label>
                        <input
                          type="text"
                          value={discordChannelId}
                          onChange={(e) => {
                            handleSaveDiscordCredentials('channelId', e.target.value);
                            setDiscordChannelPreset('custom');
                          }}
                          placeholder="Channel ID..."
                          className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
                        />
                      </div>

                      {/* Top Scorers Safety Warning (If selected) */}
                      {(discordChannelPreset === 'top_scorers' || discordChannelId === DISCORD_CHANNEL_PRESETS.top_scorers.id) && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 space-y-2">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                            <ShieldAlert className="w-4 h-4 text-amber-600" />
                            <span>Privacy Gate: Top Scorers is NOT Preloaded</span>
                          </div>
                          <p className="text-[11px] text-amber-700 leading-relaxed">
                            To protect student scores and percentiles, this channel is not preloaded or broadcasted automatically.
                          </p>
                          <label className="flex items-center gap-2 text-xs font-semibold text-amber-950 cursor-pointer pt-0.5">
                            <input
                              type="checkbox"
                              checked={topScorersSafetyConfirmed}
                              onChange={(e) => setTopScorersSafetyConfirmed(e.target.checked)}
                              className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                            />
                            <span>Authorize student leaderboard broadcast for this session</span>
                          </label>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Broadcast Action Grid */}
                  <div className="space-y-2 pt-1">
                    <label className="font-bold text-zinc-800 block">Instant Broadcast Triggers</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleFireDiscordAction('daily_question')}
                        disabled={isFiringDiscord}
                        className="p-3 rounded-2xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black font-bold text-xs flex flex-col items-start gap-1 transition-all disabled:opacity-50"
                      >
                        <div className="flex items-center gap-1.5 text-emerald-400">
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Daily Question</span>
                        </div>
                        <span className="text-[10px] text-zinc-400 font-normal">Fire scheduled question of day</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFireDiscordAction('random_question')}
                        disabled={isFiringDiscord}
                        className="p-3 rounded-2xl bg-zinc-100 hover:bg-zinc-200/80 text-[var(--text-primary)] font-bold text-xs flex flex-col items-start gap-1 transition-all disabled:opacity-50"
                      >
                        <div className="flex items-center gap-1.5 text-[#5865F2]">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Random Drill</span>
                        </div>
                        <span className="text-[10px] text-[var(--text-muted)] font-normal">Pull random Q from Supabase</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFireDiscordAction('leaderboard')}
                        disabled={isFiringDiscord}
                        className="p-3 rounded-2xl bg-zinc-100 hover:bg-zinc-200/80 text-[var(--text-primary)] font-bold text-xs flex flex-col items-start gap-1 transition-all disabled:opacity-50"
                      >
                        <div className="flex items-center gap-1.5 text-amber-600">
                          <Trophy className="w-3.5 h-3.5" />
                          <span>Top Scholars</span>
                        </div>
                        <span className="text-[10px] text-[var(--text-muted)] font-normal">Broadcast student leaderboard</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFireDiscordAction('announcement')}
                        disabled={isFiringDiscord}
                        className="p-3 rounded-2xl bg-zinc-100 hover:bg-zinc-200/80 text-[var(--text-primary)] font-bold text-xs flex flex-col items-start gap-1 transition-all disabled:opacity-50"
                      >
                        <div className="flex items-center gap-1.5 text-rose-600">
                          <Bell className="w-3.5 h-3.5" />
                          <span>Announcement</span>
                        </div>
                        <span className="text-[10px] text-[var(--text-muted)] font-normal">Send official news update</span>
                      </button>
                    </div>
                  </div>

                  {/* Custom Message & Safety Studio */}
                  <div className="space-y-3 p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                    <div className="flex items-center justify-between border-b border-zinc-200/60 pb-2">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-[var(--text-primary)] text-xs">Custom Message & Safety Studio</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                        Safety Guarded
                      </span>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={customMessageTitle}
                        onChange={(e) => setCustomMessageTitle(e.target.value)}
                        placeholder="Custom Message Title (e.g. Schedule Update, Exam Tips)"
                        className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs font-semibold text-[var(--text-primary)] bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900"
                      />
                      <textarea
                        rows={3}
                        value={customMessageContent}
                        onChange={(e) => setCustomMessageContent(e.target.value)}
                        placeholder="Write custom message or announcement to broadcast to Discord..."
                        className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-zinc-800 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900 resize-none"
                      />

                      {/* Safety Confirmation Checkbox */}
                      <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[var(--card-bg)] border-2 border-[var(--ink-border)] text-xs cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={customSafetyConfirmed}
                          onChange={(e) => setCustomSafetyConfirmed(e.target.checked)}
                          className="mt-0.5 rounded border-zinc-300 text-[var(--text-primary)] focus:ring-zinc-900"
                        />
                        <div className="space-y-0.5">
                          <span className="font-bold text-[var(--text-primary)] block">Safety Verification Confirmation</span>
                          <p className="text-[11px] text-[var(--text-muted)] leading-tight">
                            I confirm this custom message adheres to safety guidelines, contains no sensitive data or individual student scores, and is ready for public Discord broadcast.
                          </p>
                        </div>
                      </label>

                      <button
                        type="button"
                        onClick={() => handleFireDiscordAction('custom_message')}
                        disabled={isFiringDiscord || !customMessageContent.trim() || !customSafetyConfirmed}
                        className="w-full py-2.5 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-40 shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Dispatch Custom Message (Safety Verified)</span>
                      </button>
                    </div>
                  </div>

                  {/* Manual Question Selector */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-zinc-800">Select Specific Question</label>
                      <button
                        type="button"
                        onClick={() => handleFireDiscordAction('custom_question')}
                        disabled={isFiringDiscord}
                        className="text-[11px] font-bold text-[#5865F2] hover:underline disabled:opacity-50"
                      >
                        Fire Selected Question &rarr;
                      </button>
                    </div>
                    <select
                      value={selectedDiscordQId}
                      onChange={(e) => setSelectedDiscordQId(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-[var(--text-primary)] bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    >
                      {questions.map((q) => (
                        <option key={q.id} value={q.id}>
                          {q.id} - [{q.category?.toUpperCase()}] {q.topic}: {(q.prompt || (q as any).context)?.slice(0, 40)}...
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Discord Embed Preview Simulator */}
                  <div className="rounded-2xl bg-[#2b2d31] text-[#dbdee1] p-4 space-y-3 font-sans border border-[#1e1f22]">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-[10px]">
                        🐢
                      </div>
                      <div>
                        <div className="font-bold text-white text-xs flex items-center gap-1.5">
                          <span>GAT Prep Bot</span>
                          <span className="bg-[#5865F2] text-white text-[9px] px-1 py-0.2 rounded font-bold">BOT</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-l-4 border-[var(--accent)] bg-[#2b2d31] pl-3 py-1 space-y-2">
                      <div className="font-bold text-white text-xs">
                        🐢 GAT Prep - Daily Question of the Day
                      </div>
                      <div className="text-[11px] text-[#dbdee1] line-clamp-2">
                        {previewDiscordQ?.prompt || (previewDiscordQ as any)?.context || 'Question prompt...'}
                      </div>
                      <div className="text-[10px] text-[#949ba4]">
                        🏷️ {previewDiscordQ?.category?.toUpperCase()} • {previewDiscordQ?.topic?.toUpperCase()}
                      </div>
                      <div className="text-[10px] bg-[#1e1f22] p-2 rounded text-[#949ba4] font-mono">
                        ||🔑 Correct Option: {previewDiscordQ?.correctOption} (Click to Reveal Spoiler)||
                      </div>
                    </div>
                  </div>

                  {/* Developer Guide Box */}
                  <div className="p-3.5 rounded-xl bg-zinc-100 text-[var(--text-muted)] text-[11px] space-y-1">
                    <div className="font-bold text-zinc-800">Discord Application Setup Guide:</div>
                    <div>1. <strong>Slash Commands Endpoint:</strong> Set Interactions Endpoint URL in Discord Developer Portal to <code>/api/discord/interactions</code>.</div>
                    <div>2. <strong>Node.js Standalone Runner:</strong> Run <code>node scripts/discord-bot.mjs</code> to register global commands and launch continuous bot worker.</div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: AI PROMPT STRUCTURES */}
        {activeTab === 'prompts' && (
          <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Question JSON Prompt */}
              <div className="nb-card rounded-2xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-primary)]">Bulk Question AI Prompt</h2>
                    <p className="text-xs text-[var(--text-muted)]">For Claude, GPT-4, or Gemini to extract 50+ questions</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt('questions', QUESTION_AI_PROMPT_TEMPLATE)}
                    className="px-3 py-1.5 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    {copiedPrompt === 'questions' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPrompt === 'questions' ? 'Copied' : 'Copy Prompt'}</span>
                  </button>
                </div>

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Use this prompt to convert Qiyas textbooks and PDFs into compliant JSON items for mass-adding to the question bank.
                </p>

                <pre className="p-4 rounded-2xl bg-[#0D120F] text-zinc-100 font-mono text-xs leading-relaxed overflow-x-auto border border-zinc-800">
                  {QUESTION_AI_PROMPT_TEMPLATE}
                </pre>
              </div>

              {/* Lesson Article Prompt */}
              <div className="nb-card rounded-2xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-primary)]">AI Lesson Article Prompt</h2>
                    <p className="text-xs text-[var(--text-muted)]">Generates step-by-step foundation teaching articles</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt('lessons', LESSON_AI_PROMPT_TEMPLATE)}
                    className="px-3 py-1.5 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    {copiedPrompt === 'lessons' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPrompt === 'lessons' ? 'Copied' : 'Copy Prompt'}</span>
                  </button>
                </div>

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Use this prompt to generate structured concept articles complete with KaTeX formulas, takeaway rules, and self-checks.
                </p>

                <pre className="p-4 rounded-2xl bg-[#0D120F] text-zinc-100 font-mono text-xs leading-relaxed overflow-x-auto border border-zinc-800">
                  {LESSON_AI_PROMPT_TEMPLATE}
                </pre>
              </div>

              {/* Branded Email OTP Template Card */}
              <div className="md:col-span-2 nb-card rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <h2 className="text-base font-bold text-[var(--text-primary)]">Supabase 6-Digit Email Verification Code Template</h2>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">
                      Send students an authentic 6-digit OTP code with GAT Prep branding instead of generic Supabase confirmation links
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt('email', EMAIL_VERIFICATION_TEMPLATE_HTML)}
                    className="px-4 py-2 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto shrink-0 shadow-xs"
                  >
                    {copiedPrompt === 'email' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedPrompt === 'email' ? 'Template Copied!' : 'Copy Branded HTML Template'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[var(--text-muted)]">
                  <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-1.5">
                    <span className="font-bold text-[var(--text-primary)]">Step 1: Open Email Templates</span>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      In your Supabase project, navigate to <strong>Authentication &rarr; Email Templates &rarr; Confirm signup</strong>.
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-1.5">
                    <span className="font-bold text-[var(--text-primary)]">Step 2: Update Subject Line</span>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed font-mono">
                      Your GAT Prep Verification Code: &#123;&#123; .Token &#125;&#125;
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] space-y-1.5">
                    <span className="font-bold text-[var(--text-primary)]">Step 3: Paste Branded HTML</span>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      Click the button above to copy the HTML, paste it into the Message body, and click <strong>Save</strong>.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Template Source Preview</div>
                  <pre className="p-4 rounded-2xl bg-[#0D120F] text-zinc-200 font-mono text-[11px] leading-relaxed max-h-56 overflow-y-auto border border-zinc-800">
                    {EMAIL_VERIFICATION_TEMPLATE_HTML}
                  </pre>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 5. STUDENT ROSTER & COGNITIVE DATA TAB */}
        {activeTab === 'users' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
            
            {/* Header & Controls */}
            <div className="nb-card rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)]">Student Roster & Cognitive Records</h2>
                <p className="text-xs text-[var(--text-muted)] font-medium">
                  Live Supabase user profiles, email verification status, and question attempt metrics
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 rounded-xl border border-zinc-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 w-64"
                  />
                </div>

                <button
                  type="button"
                  onClick={fetchStudentUsers}
                  disabled={isLoadingUsers}
                  className="px-3.5 py-2 rounded-xl nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUsers ? 'animate-spin' : ''}`} />
                  <span>Refresh Roster</span>
                </button>
              </div>
            </div>

            {/* Metrics HUD Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl nb-card shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Registered</div>
                <div className="text-2xl font-black font-mono text-[var(--text-primary)] mt-1">{userList.length}</div>
              </div>
              <div className="p-5 rounded-2xl nb-card shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Verified Emails</div>
                <div className="text-2xl font-black font-mono text-emerald-600 mt-1">
                  {userList.filter((u) => u.email_verified).length}
                </div>
              </div>
              <div className="p-5 rounded-2xl nb-card shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Questions Answered</div>
                <div className="text-2xl font-black font-mono text-[var(--text-primary)] mt-1">
                  {userList.reduce((acc, u) => acc + (u.totalAttempts || 0), 0)}
                </div>
              </div>
              <div className="p-5 rounded-2xl nb-card shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Administrators</div>
                <div className="text-2xl font-black font-mono text-[var(--text-primary)] mt-1">
                  {userList.filter((u) => u.is_admin).length}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Practice Answers', userList.reduce((sum, user) => sum + (user.practiceAttempts || 0), 0)],
                ['Mock Answers', userList.reduce((sum, user) => sum + (user.mockAttempts || 0), 0)],
                ['Mock Exams Completed', userList.reduce((sum, user) => sum + (user.mockExamsCompleted || 0), 0)],
                ['Time on Site', formatSiteTime(userList.reduce((sum, user) => sum + (user.siteTimeSeconds || 0), 0))],
              ].map(([label, value]) => <div key={label} className="p-5 rounded-2xl nb-card shadow-xs"><div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">{label}</div><div className="text-2xl font-black font-mono text-[var(--text-primary)] mt-1">{value}</div></div>)}
            </div>
            <p className="text-xs text-[var(--text-muted)]">Time on site counts signed-in students while this site is visible and focused. Updates refresh every 30 seconds.</p>
            {usersError && <p role="alert" className="text-sm text-rose-600">{usersError}</p>}

            {/* Students Table */}
            <div className="nb-card rounded-2xl shadow-xs overflow-hidden">
              {isLoadingUsers ? (
                <div className="p-12 text-center text-xs font-medium text-zinc-400 flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-[var(--text-muted)]" />
                  <span>Querying student profiles from Supabase...</span>
                </div>
              ) : userList.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <Users className="w-10 h-10 text-zinc-300 mx-auto" />
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">No student profiles found</h3>
                  <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
                    When students sign up or log attempts, their profiles, verification status, and cognitive performance metrics will automatically display here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-zinc-50/80 border-b border-zinc-100 text-[var(--text-muted)] font-bold uppercase text-[10px] tracking-wider">
                        <th className="py-3.5 px-6">Student</th>
                        <th className="py-3.5 px-4">Verification</th>
                        <th className="py-3.5 px-4">Target / Exam</th>
                        <th className="py-3.5 px-4">Practice / Mock Qs</th>
                        <th className="py-3.5 px-4">Mock Exams</th>
                        <th className="py-3.5 px-4">Time on Site</th>
                        <th className="py-3.5 px-4">Accuracy</th>
                        <th className="py-3.5 px-4">Avg Pace</th>
                        <th className="py-3.5 px-4">Role</th>
                        <th className="py-3.5 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {userList
                        .filter((u) => {
                          if (!userSearchQuery) return true;
                          const q = userSearchQuery.toLowerCase();
                          return (
                            u.email?.toLowerCase().includes(q) ||
                            u.display_name?.toLowerCase().includes(q)
                          );
                        })
                        .map((user) => (
                          <tr key={user.id} className="hover:bg-zinc-50/50 transition-colors">
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-zinc-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                                  {(user.display_name || user.email || 'S').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-bold text-[var(--text-primary)]">{user.display_name || 'Anonymous Student'}</div>
                                  <div className="text-[11px] text-zinc-400 font-mono truncate max-w-[200px]">{user.email}</div>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-4">
                              {user.email_verified ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>Verified</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  <span>Pending</span>
                                </span>
                              )}
                            </td>

                            <td className="py-4 px-4">
                              <div className="font-bold text-zinc-800">{user.target_score || 95}+ Goal</div>
                              <div className="text-[11px] text-zinc-400 font-mono">{user.exam_date || 'No Date Set'}</div>
                            </td>

                            <td className="py-4 px-4 font-mono font-bold text-zinc-800">
                              <div>{user.practiceAttempts || 0} / {user.mockAttempts || 0}</div>
                              <div className="text-[10px] font-normal text-zinc-400 mt-1">{user.totalAttempts || 0} answered total</div>
                            </td>

                            <td className="py-4 px-4 font-mono text-[var(--text-muted)]">{user.mockExamsCompleted || 0}</td>
                            <td className="py-4 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">{formatSiteTime(user.siteTimeSeconds || 0)}</td>

                            <td className="py-4 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-md font-mono font-bold text-[11px] ${
                                  (user.accuracyPct || 0) >= 75
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : (user.accuracyPct || 0) >= 50
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-zinc-100 text-zinc-700'
                                }`}
                              >
                                {user.accuracyPct || 0}%
                              </span>
                            </td>

                            <td className="py-4 px-4 font-mono text-[var(--text-muted)]">
                              {user.avgPaceSeconds ? `${user.avgPaceSeconds}s` : '-'}
                            </td>

                            <td className="py-4 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  user.is_admin
                                    ? 'bg-[#0D120F] text-white'
                                    : 'bg-zinc-100 text-zinc-700'
                                }`}
                              >
                                {user.is_admin ? 'Admin' : 'Student'}
                              </span>
                            </td>

                            <td className="py-4 px-6 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggleAdminRole(user.id, user.is_admin)}
                                className="px-2.5 py-1 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-[11px] font-semibold text-zinc-700 transition-colors"
                              >
                                {user.is_admin ? 'Demote to Student' : 'Promote to Admin'}
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 6: QUESTION QUALITY REPORTS */}
        {activeTab === 'reports' && (
          <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in duration-200">
            {/* Header / Summary Card */}
            <div className="nb-card rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                    <Flag className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">Student Question Reports & Error Flags</h2>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Live reports submitted by students from the practice drills and CBT exam arena.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Filter Pills */}
                <div className="flex bg-zinc-100 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setReportFilter('all')}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      reportFilter === 'all' ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-2xs font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    All ({reportList.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportFilter('pending')}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      reportFilter === 'pending' ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-2xs font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Pending ({reportList.filter((r) => r.status === 'pending').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportFilter('resolved')}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      reportFilter === 'resolved' ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-2xs font-bold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Resolved ({reportList.filter((r) => r.status === 'resolved').length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={fetchReports}
                  disabled={isLoadingReports}
                  className="px-3.5 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Reports List */}
            <div className="nb-card rounded-2xl p-6 shadow-xs">
              {isLoadingReports ? (
                <div className="p-12 text-center text-zinc-400 text-xs flex flex-col items-center gap-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-zinc-400" />
                  <span>Loading reported questions...</span>
                </div>
              ) : reportList.length === 0 ? (
                <div className="p-12 text-center text-zinc-400 text-xs flex flex-col items-center gap-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-1" />
                  <p className="font-bold text-zinc-800 text-sm">No Question Reports Found</p>
                  <p className="max-w-md text-[var(--text-muted)]">
                    Students haven&apos;t flagged any questions yet, or all reported issues have been marked resolved.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-100 text-zinc-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Question ID</th>
                        <th className="py-3 px-4">Issue Category</th>
                        <th className="py-3 px-4">Student Details</th>
                        <th className="py-3 px-4">Reported By</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {reportList
                        .filter((r) => (reportFilter === 'all' ? true : r.status === reportFilter))
                        .map((report) => {
                          const matchedQuestion = questions.find((q) => q.id === report.questionId);
                          return (
                            <tr key={report.id} className="hover:bg-zinc-50/70 transition-colors">
                              <td className="py-4 px-4">
                                {report.status === 'resolved' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    <span>Resolved</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                    <AlertCircle className="w-3 h-3 text-rose-600" />
                                    <span>Pending</span>
                                  </span>
                                )}
                              </td>

                              <td className="py-4 px-4">
                                <div className="font-mono font-bold text-[var(--text-primary)]">{report.questionId}</div>
                                {matchedQuestion && (
                                  <div className="text-[11px] text-[var(--text-muted)] line-clamp-1 max-w-[220px]">
                                    {matchedQuestion.prompt}
                                  </div>
                                )}
                              </td>

                              <td className="py-4 px-4">
                                <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 text-zinc-800 border border-zinc-200/60 inline-block">
                                  {report.issue}
                                </span>
                              </td>

                              <td className="py-4 px-4 max-w-xs">
                                <p className="text-zinc-700 font-medium whitespace-pre-wrap text-[11px]">
                                  {report.details || '-'}
                                </p>
                              </td>

                              <td className="py-4 px-4 text-[var(--text-muted)] font-mono text-[11px]">
                                {report.userEmail || 'Anonymous'}
                              </td>

                              <td className="py-4 px-4 text-zinc-400 font-mono text-[11px]">
                                {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : '-'}
                              </td>

                              <td className="py-4 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleToggleReportStatus(report.id, report.status)}
                                  className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-colors border ${
                                    report.status === 'resolved'
                                      ? 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                                      : 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs'
                                  }`}
                                >
                                  {report.status === 'resolved' ? 'Reopen Flag' : 'Mark Resolved'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </AppShell>
  );
}
