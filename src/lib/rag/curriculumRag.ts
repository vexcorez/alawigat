import type { SupabaseClient } from '@supabase/supabase-js';
import { CURRICULUM_CHAPTERS, type CurriculumChapter, type CurriculumLesson } from '@/data/curriculum';

interface RagChunk {
  id: string;
  lessonId: string;
  chapterId: string;
  topic: string;
  title: string;
  kind: 'overview' | 'table' | 'format' | 'step' | 'walkthrough' | 'quiz';
  text: string;
  searchTokens: Set<string>;
}

const ARABIC_TOPIC_SYNONYMS: Array<[RegExp, string]> = [
  [/قابلية القسمة|القسمة|الباقي/, 'divisibility remainder mod'],
  [/الأعداد الأولية|عدد أولي|العوامل|القاسم|المضاعف/, 'prime factor divisor gcd lcm'],
  [/الكسور|كسر|عشري|نسبة مئوية|خصم/, 'fraction decimal percent discount ratio'],
  [/الأسس|أس|الآحاد|قوة/, 'exponent power units digit mod 4 cycle'],
  [/الجذور|جذر/, 'root radical rationalize square'],
  [/المعادلات|جبر|متتابعة|متباينة/, 'algebra equation sequence inequality'],
  [/المثلث|الزوايا|الدائرة|مضلع|مساحة/, 'geometry triangle circle polygon angle area'],
  [/السرعة|المسافة|الزمن|الساعة|العمل|الصنابير/, 'speed distance time clock work pipe'],
  [/المتوسط|الوسيط|الاحتمال|التباديل|التوافيق/, 'average mean median probability permutation combination'],
  [/المقارنة|الكمية/, 'comparison column quantitative'],
  [/التناظر|تناظر/, 'analogy bridge direction'],
  [/استيعاب المقروء|النص|القطعة/, 'reading comprehension passage trap'],
  [/إكمال الجمل/, 'sentence completion polarity contrast'],
  [/الخطأ السياقي/, 'contextual error antonym swap lookalike'],
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'what', 'how', 'why',
  'when', 'where', 'which', 'are', 'was', 'were', 'can', 'does', 'did', 'into',
  'about', 'give', 'explain', 'show', 'tell', 'please', 'question', 'help', 'me',
]);

function tokenize(text: string): Set<string> {
  let enriched = text.toLowerCase();
  for (const [re, syn] of ARABIC_TOPIC_SYNONYMS) {
    if (re.test(text)) enriched += ` ${syn}`;
  }
  const matches = enriched.match(/[a-z0-9\u0600-\u06ff]{2,}/g) || [];
  return new Set(matches.filter((tok) => !STOP_WORDS.has(tok)));
}

let cachedChunks: RagChunk[] | null = null;

function buildIndex(): RagChunk[] {
  if (cachedChunks) return cachedChunks;
  const chunks: RagChunk[] = [];

  for (const chapter of CURRICULUM_CHAPTERS) {
    for (const lesson of chapter.lessons) {
      const overviewText = `[${chapter.title} | Lesson ${lesson.number}: ${lesson.title}] Goal: ${lesson.goal}`;
      chunks.push({
        id: `${lesson.id}:overview`,
        lessonId: lesson.id,
        chapterId: chapter.id,
        topic: lesson.relatedTopic,
        title: `${lesson.number} ${lesson.title}`,
        kind: 'overview',
        text: overviewText,
        searchTokens: tokenize(`${overviewText} ${chapter.summary} ${lesson.relatedTopic}`),
      });

      for (const table of lesson.referenceTables || []) {
        const rowsStr = table.rows.slice(0, 8).map((r) => r.join(' | ')).join('\n');
        const text = `Table "${table.title}" (${lesson.number} ${lesson.title}):\nHeaders: ${table.headers.join(' | ')}\n${rowsStr}`;
        chunks.push({
          id: `${lesson.id}:table:${table.id}`,
          lessonId: lesson.id,
          chapterId: chapter.id,
          topic: lesson.relatedTopic,
          title: table.title,
          kind: 'table',
          text,
          searchTokens: tokenize(`${table.title} ${table.subtitle || ''} ${text}`),
        });
      }

      for (const fmt of lesson.questionFormats || []) {
        const text = `Format [${fmt.formatTag}] ${fmt.title}: Spot by: ${fmt.howToSpot} Example: ${fmt.exampleProblem} Shortcut: ${fmt.shortcutMove} Answer: ${fmt.answer} Trap: ${fmt.commonTrap}`;
        chunks.push({
          id: `${lesson.id}:fmt:${fmt.id}`,
          lessonId: lesson.id,
          chapterId: chapter.id,
          topic: lesson.relatedTopic,
          title: fmt.title,
          kind: 'format',
          text,
          searchTokens: tokenize(text),
        });
      }

      for (const step of lesson.steps) {
        const text = `Idea "${step.title}" (${lesson.number}): ${step.explanation} ${step.formula ? `Formula: ${step.formula.expression}` : ''} Example: ${step.miniExample.problem} => ${step.miniExample.solution} ${step.trapWarning ? `Trap: ${step.trapWarning}` : ''}`;
        chunks.push({
          id: `${lesson.id}:step:${step.id}`,
          lessonId: lesson.id,
          chapterId: chapter.id,
          topic: lesson.relatedTopic,
          title: step.title,
          kind: 'step',
          text,
          searchTokens: tokenize(text),
        });
      }

      const w = lesson.walkthrough;
      const wText = `Worked Example (${lesson.number}): ${w.problem} | Shortcut (${w.shortcutLabel}): ${w.shortcutText} | Answer: ${w.correctValue}`;
      chunks.push({
        id: `${lesson.id}:walkthrough`,
        lessonId: lesson.id,
        chapterId: chapter.id,
        topic: lesson.relatedTopic,
        title: `${lesson.number} Walkthrough`,
        kind: 'walkthrough',
        text: wText,
        searchTokens: tokenize(wText),
      });
    }
  }

  cachedChunks = chunks;
  return chunks;
}

export function findCurriculumLesson(
  lessonId: string
): { chapter: CurriculumChapter; lesson: CurriculumLesson } | null {
  for (const chapter of CURRICULUM_CHAPTERS) {
    const lesson = chapter.lessons.find((l) => l.id === lessonId);
    if (lesson) return { chapter, lesson };
  }
  return null;
}

export function formatLessonContextBlock(
  chapter: CurriculumChapter,
  lesson: CurriculumLesson
): string {
  const tables = (lesson.referenceTables || [])
    .map(
      (t) =>
        `Table: ${t.title}\n${t.headers.join(' | ')}\n${t.rows.map((r) => r.join(' | ')).join('\n')}`
    )
    .join('\n\n');
  const formats = (lesson.questionFormats || [])
    .map(
      (f) =>
        `[${f.formatTag}] ${f.title} | Spot: ${f.howToSpot} | Shortcut: ${f.shortcutMove} | Trap: ${f.commonTrap}`
    )
    .join('\n');
  const ideas = lesson.steps
    .map(
      (s, i) =>
        `Idea ${i + 1}: ${s.title} - ${s.explanation}${s.formula ? ` Formula: ${s.formula.expression}` : ''}${s.trapWarning ? ` Trap: ${s.trapWarning}` : ''}`
    )
    .join('\n');

  return `Chapter ${chapter.chapterNumber}: ${chapter.title}
Lesson ${lesson.number}: ${lesson.title}
Goal: ${lesson.goal}
Topic key: ${lesson.relatedTopic}

Key Ideas:
${ideas}

${tables ? `Reference Tables:\n${tables}\n` : ''}
${formats ? `Qiyas Question Formats:\n${formats}` : ''}`.slice(0, 4800);
}

export function retrieveCurriculumContext({
  query,
  activeLessonId,
  activeTopic,
  maxChars = 3600,
}: {
  query: string;
  activeLessonId?: string;
  activeTopic?: string;
  maxChars?: number;
}): string {
  const chunks = buildIndex();
  const qTokens = tokenize(query);
  const normTopic = (activeTopic || '').toLowerCase();

  const scored = chunks
    .map((chunk) => {
      let score = 0;
      if (activeLessonId && chunk.lessonId === activeLessonId) score += 3;
      if (normTopic && chunk.topic.toLowerCase() === normTopic) score += 2.5;
      for (const tok of qTokens) {
        if (chunk.searchTokens.has(tok)) {
          score += chunk.kind === 'table' || chunk.kind === 'format' ? 2.2 : 1.5;
        }
      }
      return { chunk, score };
    })
    .filter((entry) => entry.score > 1.2)
    .sort((a, b) => b.score - a.score);

  const selected: string[] = [];
  let used = 0;
  for (const { chunk } of scored) {
    // Avoid duplicating every single block of the active lesson when already included above
    if (activeLessonId && chunk.lessonId === activeLessonId && chunk.kind !== 'table' && chunk.kind !== 'format') {
      continue;
    }
    const piece = `- ${chunk.text.slice(0, 750)}`;
    if (used + piece.length > maxChars) continue;
    selected.push(piece);
    used += piece.length;
    if (selected.length >= 6) break;
  }

  return selected.length > 0
    ? selected.join('\n')
    : 'No extra cross-chapter curriculum matches found for this query.';
}

export async function fetchMatchingBankQuestions(
  supabase: SupabaseClient | null,
  { topic, limit = 3 }: { topic?: string; limit?: number }
): Promise<string> {
  if (!supabase || !topic) return '';
  try {
    const { data, error } = await supabase
      .from('questions')
      .select('id, prompt, correct_option, speed_shortcut, difficulty')
      .eq('topic', topic)
      .limit(12);
    if (error || !data || data.length === 0) return '';

    const shuffled = [...data].sort(() => Math.random() - 0.5).slice(0, limit);
    return shuffled
      .map(
        (q, i) =>
          `Bank Q${i + 1} (${q.difficulty || 'target'}): ${String(q.prompt || '').slice(0, 260)} | Answer: ${q.correct_option || 'n/a'}${q.speed_shortcut ? ` | Shortcut: ${String(q.speed_shortcut).slice(0, 180)}` : ''}`
      )
      .join('\n');
  } catch {
    return '';
  }
}

export async function loadStudentProfileContext(
  supabase: SupabaseClient | null,
  userId?: string | null
): Promise<string> {
  if (!supabase || !userId) {
    return `<student_profile>\nRole: Saudi high-school GAT student (guest/local context).\n</student_profile>`;
  }

  try {
    const [{ data: profile }, { data: attempts }] = await Promise.all([
      supabase
        .from('profiles')
        .select('display_name, target_score, exam_date')
        .eq('id', userId)
        .maybeSingle(),
      supabase
        .from('question_attempts')
        .select('is_correct, questions(topic)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(80),
    ]);

    const agg = new Map<string, { right: number; total: number }>();
    for (const row of attempts || []) {
      const qRel = (row as { questions?: { topic?: string } | Array<{ topic?: string }> | null }).questions;
      const topic = Array.isArray(qRel) ? qRel[0]?.topic : qRel?.topic;
      if (!topic) continue;
      const cur = agg.get(topic) || { right: 0, total: 0 };
      cur.total += 1;
      if ((row as { is_correct?: boolean }).is_correct) cur.right += 1;
      agg.set(topic, cur);
    }

    const weakTopics = Array.from(agg.entries())
      .filter(([, s]) => s.total >= 2)
      .map(([topic, s]) => ({ topic, acc: Math.round((s.right / s.total) * 100), total: s.total }))
      .sort((a, b) => a.acc - b.acc)
      .slice(0, 3);

    const lines: string[] = [];
    if (profile?.display_name) lines.push(`Name: ${String(profile.display_name).slice(0, 60)}`);
    if (profile?.target_score) lines.push(`Target GAT Score: ${profile.target_score}+`);
    if (profile?.exam_date) lines.push(`Exam Date: ${profile.exam_date}`);
    if (weakTopics.length > 0) {
      lines.push(
        `Weakest Topics: ${weakTopics.map((w) => `${w.topic.replace(/_/g, ' ')} (${w.acc}% over ${w.total} Qs)`).join(', ')}`
      );
    } else {
      lines.push('Weakest Topics: Not enough logged attempts yet.');
    }

    return `<student_profile>\n${lines.join('\n')}\n</student_profile>`;
  } catch {
    return `<student_profile>\nRole: Saudi high-school GAT student.\n</student_profile>`;
  }
}
