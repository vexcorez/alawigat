import type { CurriculumChapter, CurriculumLesson, CurriculumTrack } from './types';
import { QUANT_CHAPTERS as RAW_QUANT_CHAPTERS } from './quantChapters';
import { VERBAL_CHAPTERS as RAW_VERBAL_CHAPTERS } from './verbalChapters';
import { FOUNDATIONS_CHAPTER } from './foundationsChapter';
import { LESSON_ENRICHMENTS } from './enrichments';
import { STEP_ENHANCEMENTS } from './stepEnhancements';

function applyEnrichment(lesson: CurriculumLesson): CurriculumLesson {
  const enrich = LESSON_ENRICHMENTS[lesson.id];
  const enhancedSteps = lesson.steps.map((step) => {
    const stepPatch = STEP_ENHANCEMENTS[step.id];
    if (!stepPatch) return step;
    return {
      ...step,
      formula: step.formula ?? stepPatch.formula,
      visual: step.visual ?? stepPatch.visual,
    };
  });

  if (!enrich) {
    return {
      ...lesson,
      steps: enhancedSteps,
    };
  }

  return {
    ...lesson,
    interactiveLab: lesson.interactiveLab ?? enrich.interactiveLab,
    referenceTables: lesson.referenceTables ?? enrich.referenceTables,
    questionFormats: lesson.questionFormats ?? enrich.questionFormats,
    steps: enhancedSteps,
  };
}

function enrichChapter(chapter: CurriculumChapter): CurriculumChapter {
  return {
    ...chapter,
    lessons: chapter.lessons.map(applyEnrichment),
  };
}

/**
 * Complete frontend-hardcoded curriculum for AlawiGAT:
 * - Quantitative: Chapters 1 to 6 (21 structured lessons: 6 deep Foundations + 15 core lessons)
 * - Verbal: Chapters 1 to 4 (10 structured lessons)
 * Total: 10 chapters, 31 rich lessons with Reference Tables, Qiyas Question Formats, and 12 Interactive Labs.
 */
export const QUANT_CHAPTERS: CurriculumChapter[] = [
  enrichChapter(FOUNDATIONS_CHAPTER),
  ...RAW_QUANT_CHAPTERS.slice(1).map(enrichChapter),
];

export const VERBAL_CHAPTERS: CurriculumChapter[] = RAW_VERBAL_CHAPTERS.map(enrichChapter);

export const CURRICULUM_CHAPTERS: CurriculumChapter[] = [
  ...QUANT_CHAPTERS,
  ...VERBAL_CHAPTERS,
];

export function getChaptersByTrack(track: CurriculumTrack): CurriculumChapter[] {
  return track === 'quantitative' ? QUANT_CHAPTERS : VERBAL_CHAPTERS;
}

export { FOUNDATIONS_CHAPTER, LESSON_ENRICHMENTS };
export * from './types';
