import {
  AssessmentDimension,
  CompetencyDescriptor,
  CompetencyLevel,
  FinalCompetencyReport,
  MissionAttemptSummary,
  MissionDefinition,
  MissionDifficulty,
  MissionTask,
  MissionTaskResult,
  MissionTaskSubmission,
  ScoreBucket,
  SkillEvaluation,
  SkillId,
} from '../types/missions';

export const DIFFICULTY_WEIGHTS: Record<MissionDifficulty, number> = {
  1: 1.0,
  2: 1.25,
  3: 1.5,
};

export const BASE_TASK_POINTS = 100;

export function getTaskMaxPoints(task: Pick<MissionTask, 'difficulty'>): number {
  return Math.round(BASE_TASK_POINTS * DIFFICULTY_WEIGHTS[task.difficulty]);
}

function emptyBucket(): ScoreBucket {
  return { earned: 0, max: 0, percent: null, count: 0 };
}

function finalizeBucket(bucket: ScoreBucket): ScoreBucket {
  return {
    ...bucket,
    percent: bucket.max > 0 ? Math.round((bucket.earned / bucket.max) * 100) : null,
  };
}

/**
 * Scores a single task submission fairly:
 * - Single choice: 1 if exact match, else 0.
 * - Multi-select: (correctSelected - wrongSelected) / totalCorrect, clamped to [0, 1],
 *   so checking all boxes yields 0 instead of 100%.
 * - Rubric checklist (for practical/architectural cases): blends 70% choice score + 30% rubric score.
 *   Rubric uses the same anti-gaming formula on isKey vs distractor criteria.
 */
export function scoreMissionTask(
  task: MissionTask,
  submission: MissionTaskSubmission
): MissionTaskResult {
  const maxPoints = getTaskMaxPoints(task);
  const selected = Array.from(new Set(submission.selectedIndices)).filter(
    (idx) => idx >= 0 && idx < task.options.length
  );
  const checkedRubric = Array.from(new Set(submission.checkedRubricIds));

  if (submission.skipped || (selected.length === 0 && checkedRubric.length === 0)) {
    return {
      taskId: task.id,
      title: task.title,
      format: task.format,
      dimension: task.dimension,
      priority: task.priority,
      difficulty: task.difficulty,
      skillTags: task.skillTags,
      earnedPoints: 0,
      maxPoints,
      scoreRatio: 0,
      isCorrect: false,
      isPartial: false,
      skipped: Boolean(submission.skipped) || selected.length === 0,
      selectedIndices: selected,
      checkedRubricIds: checkedRubric,
      noteText: submission.noteText,
      timeSpentSeconds: Math.max(0, Math.round(submission.timeSpentSeconds)),
    };
  }

  const isMulti = Boolean(task.isMultiSelect) || task.correctIndices.length > 1;
  const correctSet = new Set(task.correctIndices);

  let choiceRatio = 0;
  if (isMulti) {
    let rightHits = 0;
    let wrongHits = 0;
    for (const idx of selected) {
      if (correctSet.has(idx)) rightHits++;
      else wrongHits++;
    }
    const raw = task.correctIndices.length > 0 ? (rightHits - wrongHits) / task.correctIndices.length : 0;
    choiceRatio = Math.max(0, Math.min(1, raw));
  } else {
    choiceRatio =
      selected.length === 1 && correctSet.has(selected[0]) ? 1 : 0;
  }

  let finalRatio = choiceRatio;

  if (task.rubricItems && task.rubricItems.length > 0) {
    const keyItems = task.rubricItems.filter((item) => item.isKey);
    const keySet = new Set(keyItems.map((item) => item.id));
    let keyHits = 0;
    let badHits = 0;
    for (const id of checkedRubric) {
      if (keySet.has(id)) keyHits++;
      else if (task.rubricItems.some((item) => item.id === id)) badHits++;
    }
    const rubricRatio =
      keyItems.length > 0 ? Math.max(0, Math.min(1, (keyHits - badHits) / keyItems.length)) : 0;
    finalRatio = Math.max(0, Math.min(1, choiceRatio * 0.7 + rubricRatio * 0.3));
  }

  const earnedPoints = Math.round(maxPoints * finalRatio);
  const isCorrect = finalRatio >= 0.999;
  const isPartial = !isCorrect && finalRatio > 0;

  return {
    taskId: task.id,
    title: task.title,
    format: task.format,
    dimension: task.dimension,
    priority: task.priority,
    difficulty: task.difficulty,
    skillTags: task.skillTags,
    earnedPoints,
    maxPoints,
    scoreRatio: Number(finalRatio.toFixed(4)),
    isCorrect,
    isPartial,
    skipped: false,
    selectedIndices: selected,
    checkedRubricIds: checkedRubric,
    noteText: submission.noteText,
    timeSpentSeconds: Math.max(0, Math.round(submission.timeSpentSeconds)),
  };
}

/**
 * Anti-inflation competency grading:
 * A high level CANNOT be achieved by answering only simple theory questions correctly.
 */
export function computeCompetencyLevel(params: {
  overallPercent: number;
  requiredPercent: number | null;
  practiceArchEngPercent: number | null;
  difficulty3Percent: number | null;
}): { level: CompetencyLevel; capReason: string | null } {
  const { overallPercent, requiredPercent, practiceArchEngPercent, difficulty3Percent } = params;
  const reqPct = requiredPercent ?? overallPercent;
  const practical = practiceArchEngPercent;
  const hard = difficulty3Percent;

  if (overallPercent < 40) {
    return { level: 'Начальный', capReason: null };
  }

  // Cannot exceed "Базовый" if practical/architecture/engineering tasks are missing or weak
  if (practical === null || practical < 50) {
    const capReason =
      overallPercent >= 65
        ? 'Уровень ограничен «Базовым»: чтобы получить «Уверенный», нужно увереннее решать практические, архитектурные и инженерные задачи (от 50%).'
        : null;
    return { level: 'Базовый', capReason };
  }

  if (overallPercent < 65) {
    return { level: 'Базовый', capReason: null };
  }

  // Check "Уверенный" -> "Продвинутый" gates
  const meetsAdvanced =
    overallPercent >= 80 &&
    practical >= 70 &&
    hard !== null &&
    hard >= 60 &&
    reqPct >= 75;

  if (!meetsAdvanced) {
    let capReason: string | null = null;
    if (overallPercent >= 80) {
      if (hard === null || hard < 60) {
        capReason =
          'Уровень ограничен «Уверенным»: высокий общий балл, но сложные задачи уровня 3 решены ниже 60%.';
      } else if (practical < 70) {
        capReason =
          'Уровень ограничен «Уверенным»: практические и архитектурные задания требуют доработки (нужно от 70%).';
      } else if (reqPct < 75) {
        capReason =
          'Уровень ограничен «Уверенным»: обязательные компетенции пока ниже 75%.';
      }
    }
    return { level: 'Уверенный', capReason };
  }

  // Check "Продвинутый" -> "Экспертный" gates
  const meetsExpert =
    overallPercent >= 90 &&
    practical >= 85 &&
    hard !== null &&
    hard >= 80 &&
    reqPct >= 85;

  if (!meetsExpert) {
    let capReason: string | null = null;
    if (overallPercent >= 90) {
      if (hard === null || hard < 80) {
        capReason =
          'Уровень ограничен «Продвинутым»: для «Экспертного» требуется от 80% на сложных задачах уровня 3.';
      } else if (practical < 85) {
        capReason =
          'Уровень ограничен «Продвинутым»: для «Экспертного» требуется от 85% в практике, архитектуре и инженерии.';
      } else if (reqPct < 85) {
        capReason =
          'Уровень ограничен «Продвинутым»: для «Экспертного» обязательные компетенции должны быть не ниже 85%.';
      }
    }
    return { level: 'Продвинутый', capReason };
  }

  return { level: 'Экспертный', capReason: null };
}

function aggregateTaskResults(taskResults: MissionTaskResult[]) {
  let earnedPoints = 0;
  let maxPoints = 0;

  const requiredBucket = emptyBucket();
  const bonusBucket = emptyBucket();

  const dimensions: Record<AssessmentDimension, ScoreBucket> = {
    theory: emptyBucket(),
    practice: emptyBucket(),
    architecture: emptyBucket(),
    engineering: emptyBucket(),
  };

  const difficultyScores: Record<MissionDifficulty, ScoreBucket> = {
    1: emptyBucket(),
    2: emptyBucket(),
    3: emptyBucket(),
  };

  const practicalCombined = emptyBucket();

  for (const res of taskResults) {
    earnedPoints += res.earnedPoints;
    maxPoints += res.maxPoints;

    const pBucket = res.priority === 'required' ? requiredBucket : bonusBucket;
    pBucket.earned += res.earnedPoints;
    pBucket.max += res.maxPoints;
    pBucket.count += 1;

    const dBucket = dimensions[res.dimension];
    dBucket.earned += res.earnedPoints;
    dBucket.max += res.maxPoints;
    dBucket.count += 1;

    if (res.dimension !== 'theory') {
      practicalCombined.earned += res.earnedPoints;
      practicalCombined.max += res.maxPoints;
      practicalCombined.count += 1;
    }

    const diffBucket = difficultyScores[res.difficulty];
    diffBucket.earned += res.earnedPoints;
    diffBucket.max += res.maxPoints;
    diffBucket.count += 1;
  }

  const finalRequired = finalizeBucket(requiredBucket);
  const finalBonus = finalizeBucket(bonusBucket);
  const finalPractical = finalizeBucket(practicalCombined);
  const finalDiff: Record<MissionDifficulty, ScoreBucket> = {
    1: finalizeBucket(difficultyScores[1]),
    2: finalizeBucket(difficultyScores[2]),
    3: finalizeBucket(difficultyScores[3]),
  };
  const finalDimensions: Record<AssessmentDimension, ScoreBucket> = {
    theory: finalizeBucket(dimensions.theory),
    practice: finalizeBucket(dimensions.practice),
    architecture: finalizeBucket(dimensions.architecture),
    engineering: finalizeBucket(dimensions.engineering),
  };

  const percent = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;

  return {
    earnedPoints,
    maxPoints,
    percent,
    requiredScore: finalRequired,
    bonusScore: finalBonus,
    dimensions: finalDimensions,
    difficultyScores: finalDiff,
    practicalCombinedPercent: finalPractical.percent,
  };
}

export function evaluateMissionAttempt(
  mission: MissionDefinition,
  taskResults: MissionTaskResult[],
  durationSeconds: number,
  completedAtIso = new Date().toISOString()
): MissionAttemptSummary {
  const agg = aggregateTaskResults(taskResults);
  const { level, capReason } = computeCompetencyLevel({
    overallPercent: agg.percent,
    requiredPercent: agg.requiredScore.percent,
    practiceArchEngPercent: agg.practicalCombinedPercent,
    difficulty3Percent: agg.difficultyScores[3].percent,
  });

  return {
    missionId: mission.id,
    completedAtIso,
    durationSeconds: Math.max(0, Math.round(durationSeconds)),
    earnedPoints: agg.earnedPoints,
    maxPoints: agg.maxPoints,
    percent: agg.percent,
    level,
    levelCapReason: capReason,
    requiredScore: agg.requiredScore,
    bonusScore: agg.bonusScore,
    dimensions: agg.dimensions,
    difficultyScores: agg.difficultyScores,
    taskResults,
  };
}

function evaluateSkills(
  descriptors: CompetencyDescriptor[],
  allTasks: MissionTask[],
  resultByTaskId: Map<string, MissionTaskResult>
): SkillEvaluation[] {
  return descriptors.map((descriptor) => {
    const relevantTasks = allTasks.filter((t) => t.skillTags.includes(descriptor.id));
    let earned = 0;
    let max = 0;
    let answeredCount = 0;

    for (const task of relevantTasks) {
      const res = resultByTaskId.get(task.id);
      if (res) {
        earned += res.earnedPoints;
        max += res.maxPoints;
        answeredCount += 1;
      }
    }

    if (answeredCount === 0 || max === 0) {
      return {
        descriptor,
        status: 'not_tested',
        percent: null,
        answeredCount: 0,
        totalCount: relevantTasks.length,
      };
    }

    const percent = Math.round((earned / max) * 100);
    const status =
      percent >= 70 && answeredCount >= Math.min(2, relevantTasks.length)
        ? 'confirmed'
        : percent >= 45
          ? 'in_progress'
          : 'gap';

    return {
      descriptor,
      status,
      percent,
      answeredCount,
      totalCount: relevantTasks.length,
    };
  });
}

export function buildFinalCompetencyReport(
  missions: MissionDefinition[],
  missionResults: Partial<Record<string, MissionAttemptSummary>>,
  requiredDescriptors: CompetencyDescriptor[],
  bonusDescriptors: CompetencyDescriptor[]
): FinalCompetencyReport {
  const allTasks: MissionTask[] = missions.flatMap((m) => m.tasks);
  const taskById = new Map<string, MissionTask>(allTasks.map((t) => [t.id, t]));
  const resultByTaskId = new Map<string, MissionTaskResult>();
  const collectedResults: MissionTaskResult[] = [];

  let completedMissionsCount = 0;
  for (const m of missions) {
    const attempt = missionResults[m.id];
    if (attempt && attempt.taskResults.length > 0) {
      completedMissionsCount += 1;
      for (const tr of attempt.taskResults) {
        resultByTaskId.set(tr.taskId, tr);
        collectedResults.push(tr);
      }
    }
  }

  const agg = aggregateTaskResults(collectedResults);
  const overallPercent = collectedResults.length > 0 ? agg.percent : null;

  const { level: overallLevel, capReason: levelCapReason } =
    overallPercent !== null
      ? computeCompetencyLevel({
          overallPercent,
          requiredPercent: agg.requiredScore.percent,
          practiceArchEngPercent: agg.practicalCombinedPercent,
          difficulty3Percent: agg.difficultyScores[3].percent,
        })
      : { level: 'Начальный' as CompetencyLevel, capReason: null };

  const requiredSkills = evaluateSkills(requiredDescriptors, allTasks, resultByTaskId);
  const bonusSkills = evaluateSkills(bonusDescriptors, allTasks, resultByTaskId);

  const strengths: string[] = [];
  const gaps: string[] = [];
  const recommendationsSet = new Set<string>();
  const deepDiveSet = new Set<string>();

  for (const m of missions) {
    const attempt = missionResults[m.id];
    if (!attempt) continue;
    if (attempt.percent >= 75) {
      strengths.push(`${m.shortTitle} (${attempt.percent}%, ${attempt.level})`);
    } else if (attempt.percent < 60) {
      gaps.push(`${m.shortTitle} (${attempt.percent}%, ${attempt.level})`);
    }
  }

  for (const sk of requiredSkills) {
    if (sk.status === 'confirmed' && strengths.length < 8) {
      strengths.push(`Обязательная компетенция «${sk.descriptor.shortLabel}» — ${sk.percent}%`);
    } else if (sk.status === 'gap') {
      gaps.push(`Пробел в обязательном навыке «${sk.descriptor.shortLabel}» (${sk.percent}%)`);
    }
  }

  for (const res of collectedResults) {
    if (res.scoreRatio < 0.75) {
      const task = taskById.get(res.taskId);
      if (task) {
        if (task.priority === 'required') {
          recommendationsSet.add(task.recommendation);
        }
        deepDiveSet.add(task.deepDiveTopic);
      }
    }
  }

  // If required tasks look solid, also add bonus recommendations
  if (recommendationsSet.size < 4) {
    for (const res of collectedResults) {
      if (res.scoreRatio < 0.75) {
        const task = taskById.get(res.taskId);
        if (task) recommendationsSet.add(task.recommendation);
      }
    }
  }

  return {
    completedMissionsCount,
    totalMissionsCount: missions.length,
    overallEarned: agg.earnedPoints,
    overallMax: agg.maxPoints,
    overallPercent,
    overallLevel,
    levelCapReason,
    requiredScore: agg.requiredScore,
    bonusScore: agg.bonusScore,
    dimensions: agg.dimensions,
    difficultyScores: agg.difficultyScores,
    requiredSkills,
    bonusSkills,
    strengths: Array.from(new Set(strengths)).slice(0, 8),
    gaps: Array.from(new Set(gaps)).slice(0, 8),
    recommendations: Array.from(recommendationsSet).slice(0, 8),
    deepDiveTopics: Array.from(deepDiveSet).slice(0, 10),
  };
}
