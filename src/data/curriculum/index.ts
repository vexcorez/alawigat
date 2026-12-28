import type { CurriculumChapter, CurriculumTrack } from './types';
import { QUANT_CHAPTERS } from './quantChapters';
import { VERBAL_CHAPTERS } from './verbalChapters';

/**
 * Complete frontend-hardcoded curriculum for AlawiGAT:
 * - Quantitative: Chapters 1 to 6 (18 structured lessons)
 * - Verbal: Chapters 1 to 4 (10 structured lessons)
 */
export const CURRICULUM_CHAPTERS: CurriculumChapter[] = [
  ...QUANT_CHAPTERS,
  ...VERBAL_CHAPTERS,
];

export function getChaptersByTrack(track: CurriculumTrack): CurriculumChapter[] {
  return track === 'quantitative' ? QUANT_CHAPTERS : VERBAL_CHAPTERS;
}

export { QUANT_CHAPTERS, VERBAL_CHAPTERS };
export * from './types';
