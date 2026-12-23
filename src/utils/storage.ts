import { LevelBestRecord, RealmId, RunSummary, SavedProgress } from '../types/game';
import { MissionAttemptSummary, MissionId } from '../types/missions';

const STORAGE_KEY = 'skazaniya_o_dannykh_progress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  totalAnswered: 0,
  totalCorrect: 0,
  masteredRealms: [],
  solvedQuestionIds: [],
  completedLessonIds: [],
  interviewChecklistIds: [],
  interviewPlanDays: [],
  learnedGlossaryIds: [],
  mockRatings: {},
  recentRuns: [],
  levelRecords: {},
  missionResults: {},
  missionHistory: [],
  soundEnabled: true,
};

export function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      masteredRealms: Array.isArray(parsed.masteredRealms)
        ? (parsed.masteredRealms as RealmId[])
        : [],
      solvedQuestionIds: Array.isArray(parsed.solvedQuestionIds) ? parsed.solvedQuestionIds : [],
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? (parsed.completedLessonIds as string[])
        : [],
      interviewChecklistIds: Array.isArray(parsed.interviewChecklistIds)
        ? (parsed.interviewChecklistIds as string[])
        : [],
      interviewPlanDays: Array.isArray(parsed.interviewPlanDays)
        ? (parsed.interviewPlanDays as number[])
        : [],
      learnedGlossaryIds: Array.isArray(parsed.learnedGlossaryIds)
        ? (parsed.learnedGlossaryIds as string[])
        : [],
      mockRatings:
        parsed.mockRatings && typeof parsed.mockRatings === 'object'
          ? (parsed.mockRatings as Record<string, 'confident' | 'review' | 'no_exp'>)
          : {},
      recentRuns: Array.isArray(parsed.recentRuns) ? (parsed.recentRuns as RunSummary[]) : [],
      levelRecords:
        parsed.levelRecords && typeof parsed.levelRecords === 'object'
          ? (parsed.levelRecords as Record<number, LevelBestRecord>)
          : {},
      missionResults:
        parsed.missionResults && typeof parsed.missionResults === 'object'
          ? (parsed.missionResults as Partial<Record<MissionId, MissionAttemptSummary>>)
          : {},
      missionHistory: Array.isArray(parsed.missionHistory)
        ? (parsed.missionHistory as MissionAttemptSummary[])
        : [],
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProgress(): SavedProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return { ...DEFAULT_PROGRESS };
}
