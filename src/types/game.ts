import type { MissionAttemptSummary, MissionId } from './missions';

export type RealmId =
  | 'mari'
  | 'khakas'
  | 'altai'
  | 'russian'
  | 'tuvan'
  | 'komi'
  | 'bashkir'
  | 'kumyk'
  | 'ossetian'
  | 'buryat';

export type TopicId =
  | 'ml_ds'
  | 'sql_etl'
  | 'spark_hadoop'
  | 'json_python'
  | 'git';

export type AppSection =
  | 'missions'
  | 'play'
  | 'courses'
  | 'interview'
  | 'atlas'
  | 'codex'
  | 'records'
  | 'report';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type GameMode =
  | 'level_30'
  | 'full_30'
  | 'expedition_10'
  | 'topic_practice'
  | 'realm_practice';

export interface LevelInfo {
  id: number;
  title: string;
  difficultyLabel: string;
  rankName: string;
  description: string;
  recommendedMinutes: number;
  isSourceExam?: boolean;
}

export interface Realm {
  id: RealmId;
  name: string;
  region: string;
  symbolName: string;
  guardian: string;
  topicLabel: string;
  topicId: TopicId;
  loreSummary: string;
  accentHex: string;
}

export interface Question {
  id: string;
  level: number;
  numberInExam: number;
  realmId: RealmId;
  topicId: TopicId;
  topicName: string;
  fromSourceTest: boolean;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  mythHint: string;
}

export interface AnswerRecord {
  questionId: string;
  selectedIndex: number | null; // null = skipped
  isCorrect: boolean;
  usedHint: boolean;
  pointsEarned: number;
  timeSpentSeconds: number;
}

export interface RunSummary {
  id: string;
  dateIso: string;
  mode: GameMode;
  level?: number;
  modeLabel: string;
  totalQuestions: number;
  correctCount: number;
  skippedCount: number;
  score: number;
  maxStreak: number;
  durationSeconds: number;
  masteredRealms: RealmId[];
}

export interface LevelBestRecord {
  bestScore: number;
  bestAccuracy: number;
  attempts: number;
}

export interface AnswerInsight {
  optionLetter: string;
  optionText: string;
  conceptTitle: string;
  verdictStatus: 'correct' | 'wrong' | 'hidden';
  verdictExplanation: string;
  whatIsIt: string;
  simpleExplanation: string;
  businessAndLife: string;
  immersiveTheater: string;
  culturalPromotion: string;
  realmName: string;
  realmSymbol: string;
  realmGuardian: string;
  realmAccent: string;
}

export type CourseCategory = 'ds_ml' | 'tools' | 'interview';

export interface MiniCourseLesson {
  id: string;
  order: number;
  title: string;
  durationMinutes: number;
  summary: string;
  theory: string[];
  simpleAnalogy: string;
  codeTitle: string;
  codeExample: string;
  businessExample: string;
  cultureExample: string;
  checkQuestion: string;
  checkOptions: [string, string, string, string];
  checkCorrectIndex: number;
  checkExplanation: string;
}

export interface MiniCourse {
  id: string;
  category: CourseCategory;
  categoryLabel: string;
  title: string;
  subtitle: string;
  icon:
    | 'rocket'
    | 'planet'
    | 'earth'
    | 'moon'
    | 'sun'
    | 'satellite'
    | 'astronaut'
    | 'ufo'
    | 'comet'
    | 'telescope'
    | 'alien'
    | 'galaxy'
    | 'dish'
    | 'rover'
    | 'star'
    | 'helmet'
    | 'planetBlue'
    | 'station';
  accentHex: string;
  levelLabel: string;
  estimatedMinutes: number;
  topicsSummary: string;
  lessons: MiniCourseLesson[];
}

export interface SavedProgress {
  bestScore: number;
  totalAnswered: number;
  totalCorrect: number;
  masteredRealms: RealmId[];
  solvedQuestionIds: string[];
  completedLessonIds: string[];
  interviewChecklistIds: string[];
  interviewPlanDays: number[];
  learnedGlossaryIds: string[];
  mockRatings: Record<string, 'confident' | 'review' | 'no_exp'>;
  recentRuns: RunSummary[];
  levelRecords: Record<number, LevelBestRecord>;
  missionResults: Partial<Record<MissionId, MissionAttemptSummary>>;
  missionHistory: MissionAttemptSummary[];
  soundEnabled: boolean;
}
