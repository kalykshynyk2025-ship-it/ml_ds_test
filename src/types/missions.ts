export type MissionId =
  | 'm1_python_pytorch'
  | 'm2_asr_speech'
  | 'm3_rl'
  | 'm4_distributed'
  | 'm5_databases'
  | 'm6_backend_api'
  | 'm7_llm_ai'
  | 'm8_engineering';

export type CompetencyPriority = 'required' | 'bonus';

export type AssessmentDimension =
  | 'theory'
  | 'practice'
  | 'architecture'
  | 'engineering';

export type TaskFormat =
  | 'single'
  | 'multi'
  | 'code_analysis'
  | 'sql_task'
  | 'practical_case'
  | 'architecture_case'
  | 'scenario';

export type MissionDifficulty = 1 | 2 | 3;

export type CompetencyLevel =
  | 'Начальный'
  | 'Базовый'
  | 'Уверенный'
  | 'Продвинутый'
  | 'Экспертный';

export type RequiredSkillId =
  | 'python_pytorch'
  | 'asr_basics'
  | 'policy_gradient'
  | 'distributed_training'
  | 'python_fastapi'
  | 'sql_postgres'
  | 'git'
  | 'pytest'
  | 'docker'
  | 'llm_tools';

export type BonusSkillId =
  | 'verl'
  | 'trl'
  | 'vllm'
  | 'sglang'
  | 'asr_prod'
  | 'vector_dbs'
  | 'rlhf_practice'
  | 'ai_agents';

export type SkillId = RequiredSkillId | BonusSkillId;

export interface CompetencyDescriptor {
  id: SkillId;
  priority: CompetencyPriority;
  label: string;
  shortLabel: string;
  description: string;
  missionIds: MissionId[];
}

export interface RubricCriterion {
  id: string;
  label: string;
  /** True if this engineering criterion is genuinely required/good practice */
  isKey: boolean;
}

export interface MissionTask {
  id: string;
  missionId: MissionId;
  order: number;
  title: string;
  format: TaskFormat;
  dimension: AssessmentDimension;
  priority: CompetencyPriority;
  difficulty: MissionDifficulty;
  skillTags: SkillId[];
  prompt: string;
  /** Optional Python, SQL, YAML, Dockerfile or API spec snippet */
  codeSnippet?: string;
  codeLanguage?: 'python' | 'sql' | 'yaml' | 'bash' | 'http' | 'text';
  /** Optional case context block for practical/architectural tasks */
  caseContext?: string;
  options: string[];
  /** Indices of correct options. Length === 1 for single-choice, >= 2 for multi-select */
  correctIndices: number[];
  /** Explicit multi-select mode (also inferred if correctIndices.length > 1) */
  isMultiSelect?: boolean;
  /** Optional self-check / engineering design rubric for practical & architectural cases */
  rubricItems?: RubricCriterion[];
  /** Optional prompt for free-form architecture/code notes (stored locally in attempt) */
  notePrompt?: string;
  explanation: string;
  deepDiveTopic: string;
  recommendation: string;
}

export interface MissionDefinition {
  id: MissionId;
  number: number;
  title: string;
  shortTitle: string;
  planetName: string;
  celestialType:
    | 'python_world'
    | 'acoustic_moon'
    | 'rl_pulsar'
    | 'gpu_station'
    | 'crystal_db'
    | 'api_relay'
    | 'llm_nebula'
    | 'shipyard_dock';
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
  secondaryHex: string;
  /** Orbital layout coordinates on the interactive solar system SVG (viewBox 0 0 1000 540) */
  orbitRx: number;
  orbitRy: number;
  orbitAngleDeg: number;
  estimatedMinutes: number;
  description: string;
  focusAreas: string[];
  computeNotice?: string;
  tasks: MissionTask[];
}

export interface MissionTaskSubmission {
  taskId: string;
  selectedIndices: number[];
  checkedRubricIds: string[];
  noteText?: string;
  skipped?: boolean;
  timeSpentSeconds: number;
}

export interface MissionTaskResult {
  taskId: string;
  title: string;
  format: TaskFormat;
  dimension: AssessmentDimension;
  priority: CompetencyPriority;
  difficulty: MissionDifficulty;
  skillTags: SkillId[];
  earnedPoints: number;
  maxPoints: number;
  scoreRatio: number; // 0..1
  isCorrect: boolean;
  isPartial: boolean;
  skipped: boolean;
  selectedIndices: number[];
  checkedRubricIds: string[];
  noteText?: string;
  timeSpentSeconds: number;
}

export interface ScoreBucket {
  earned: number;
  max: number;
  percent: number | null; // null when no tasks in bucket
  count: number;
}

export interface MissionAttemptSummary {
  missionId: MissionId;
  completedAtIso: string;
  durationSeconds: number;
  earnedPoints: number;
  maxPoints: number;
  percent: number;
  level: CompetencyLevel;
  levelCapReason: string | null;
  requiredScore: ScoreBucket;
  bonusScore: ScoreBucket;
  dimensions: Record<AssessmentDimension, ScoreBucket>;
  difficultyScores: Record<MissionDifficulty, ScoreBucket>;
  taskResults: MissionTaskResult[];
}

export interface SkillEvaluation {
  descriptor: CompetencyDescriptor;
  status: 'confirmed' | 'in_progress' | 'gap' | 'not_tested';
  percent: number | null;
  answeredCount: number;
  totalCount: number;
}

export interface FinalCompetencyReport {
  completedMissionsCount: number;
  totalMissionsCount: number;
  overallEarned: number;
  overallMax: number;
  overallPercent: number | null;
  overallLevel: CompetencyLevel;
  levelCapReason: string | null;
  requiredScore: ScoreBucket;
  bonusScore: ScoreBucket;
  dimensions: Record<AssessmentDimension, ScoreBucket>;
  difficultyScores: Record<MissionDifficulty, ScoreBucket>;
  requiredSkills: SkillEvaluation[];
  bonusSkills: SkillEvaluation[];
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  deepDiveTopics: string[];
}

export const DIMENSION_LABELS: Record<AssessmentDimension, string> = {
  theory: 'Теория',
  practice: 'Практика',
  architecture: 'Архитектура',
  engineering: 'Инженерия',
};

export const FORMAT_LABELS: Record<TaskFormat, string> = {
  single: 'Тестовый вопрос',
  multi: 'Несколько ответов',
  code_analysis: 'Анализ Python-кода',
  sql_task: 'SQL-запрос',
  practical_case: 'Практический кейс',
  architecture_case: 'Архитектурный кейс',
  scenario: 'Ситуационная задача',
};

export const DIFFICULTY_LABELS: Record<MissionDifficulty, string> = {
  1: 'Базовый',
  2: 'Рабочий',
  3: 'Продвинутый',
};

export const COMPETENCY_LEVEL_ORDER: CompetencyLevel[] = [
  'Начальный',
  'Базовый',
  'Уверенный',
  'Продвинутый',
  'Экспертный',
];

export const COMPETENCY_LEVEL_COLORS: Record<CompetencyLevel, string> = {
  Начальный: '#94A3B8',
  Базовый: '#38BDF8',
  Уверенный: '#2DD4BF',
  Продвинутый: '#FBBF24',
  Экспертный: '#F472B6',
};
