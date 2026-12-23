import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BONUS_COMPETENCIES,
  MISSIONS,
  REQUIRED_COMPETENCIES,
  TOTAL_MISSION_TASKS,
} from '../data/missions';
import { MissionTask, TaskFormat } from '../types/missions';
import {
  buildFinalCompetencyReport,
  computeCompetencyLevel,
  evaluateMissionAttempt,
  getTaskMaxPoints,
  scoreMissionTask,
} from './missionScoring';

function makeTask(overrides: Partial<MissionTask> = {}): MissionTask {
  return {
    id: 'test_t1',
    missionId: 'm1_python_pytorch',
    order: 1,
    title: 'Тестовая задача',
    format: 'single',
    dimension: 'theory',
    priority: 'required',
    difficulty: 1,
    skillTags: ['python_pytorch'],
    prompt: 'Выберите верный ответ',
    options: ['Вариант A', 'Вариант B', 'Вариант C', 'Вариант D'],
    correctIndices: [1],
    explanation: 'Пояснение',
    deepDiveTopic: 'Тема',
    recommendation: 'Рекомендация',
    ...overrides,
  };
}

describe('scoreMissionTask', () => {
  it('scores single-choice exact, wrong, and skipped submissions', () => {
    const task = makeTask({ difficulty: 2, correctIndices: [2] });
    assert.equal(getTaskMaxPoints(task), 125);

    const ok = scoreMissionTask(task, {
      taskId: task.id,
      selectedIndices: [2],
      checkedRubricIds: [],
      timeSpentSeconds: 12,
    });
    assert.equal(ok.isCorrect, true);
    assert.equal(ok.earnedPoints, 125);
    assert.equal(ok.scoreRatio, 1);

    const wrong = scoreMissionTask(task, {
      taskId: task.id,
      selectedIndices: [0],
      checkedRubricIds: [],
      timeSpentSeconds: 8,
    });
    assert.equal(wrong.isCorrect, false);
    assert.equal(wrong.earnedPoints, 0);

    const skipped = scoreMissionTask(task, {
      taskId: task.id,
      selectedIndices: [],
      checkedRubricIds: [],
      skipped: true,
      timeSpentSeconds: 2,
    });
    assert.equal(skipped.skipped, true);
    assert.equal(skipped.earnedPoints, 0);
  });

  it('prevents gaming multi-select by penalizing wrong choices', () => {
    const task = makeTask({
      format: 'multi',
      isMultiSelect: true,
      difficulty: 1,
      correctIndices: [0, 2],
    });

    // Picking 1 of 2 right gives partial 0.5
    const partial = scoreMissionTask(task, {
      taskId: task.id,
      selectedIndices: [0],
      checkedRubricIds: [],
      timeSpentSeconds: 10,
    });
    assert.equal(partial.isPartial, true);
    assert.equal(partial.earnedPoints, 50);

    // Picking all 4 options: (2 right - 2 wrong) / 2 = 0 points
    const allChecked = scoreMissionTask(task, {
      taskId: task.id,
      selectedIndices: [0, 1, 2, 3],
      checkedRubricIds: [],
      timeSpentSeconds: 5,
    });
    assert.equal(allChecked.earnedPoints, 0);
    assert.equal(allChecked.isCorrect, false);
  });

  it('blends 70% choice + 30% rubric checklist with difficulty weighting', () => {
    const task = makeTask({
      format: 'practical_case',
      dimension: 'architecture',
      difficulty: 3, // max 150
      correctIndices: [1],
      rubricItems: [
        { id: 'k1', label: 'Good 1', isKey: true },
        { id: 'k2', label: 'Good 2', isKey: true },
        { id: 'b1', label: 'Bad 1', isKey: false },
      ],
    });

    // Right choice (1.0 * 0.7 = 0.7) + 1/2 key rubric (0.5 * 0.3 = 0.15) => 0.85 * 150 = 128
    const res = scoreMissionTask(task, {
      taskId: task.id,
      selectedIndices: [1],
      checkedRubricIds: ['k1'],
      timeSpentSeconds: 45,
    });
    assert.equal(res.maxPoints, 150);
    assert.equal(res.earnedPoints, 128);
    assert.equal(res.isPartial, true);

    // Right choice + distractor rubric item => rubric clamped to 0 => 0.7 * 150 = 105
    const penalized = scoreMissionTask(task, {
      taskId: task.id,
      selectedIndices: [1],
      checkedRubricIds: ['b1'],
      timeSpentSeconds: 45,
    });
    assert.equal(penalized.earnedPoints, 105);
  });
});

describe('computeCompetencyLevel (anti-inflation)', () => {
  it('caps level at Базовый when only easy theory is solved', () => {
    const res = computeCompetencyLevel({
      overallPercent: 95,
      requiredPercent: 95,
      practiceArchEngPercent: null,
      difficulty3Percent: null,
    });
    assert.equal(res.level, 'Базовый');
    assert.ok(res.capReason !== null);
  });

  it('caps level at Уверенный when difficulty-3 tasks are weak', () => {
    const res = computeCompetencyLevel({
      overallPercent: 86,
      requiredPercent: 84,
      practiceArchEngPercent: 80,
      difficulty3Percent: 45,
    });
    assert.equal(res.level, 'Уверенный');
    assert.ok(res.capReason !== null);
  });

  it('grants Экспертный only when overall, required, practical, and hard thresholds are all met', () => {
    const res = computeCompetencyLevel({
      overallPercent: 93,
      requiredPercent: 92,
      practiceArchEngPercent: 90,
      difficulty3Percent: 88,
    });
    assert.equal(res.level, 'Экспертный');
    assert.equal(res.capReason, null);
  });
});

describe('evaluateMissionAttempt & buildFinalCompetencyReport', () => {
  it('strictly separates required and bonus competencies and tracks repeat attempts', () => {
    const mission = MISSIONS[0];
    const reqPerfectResults = mission.tasks.map((task) =>
      scoreMissionTask(task, {
        taskId: task.id,
        selectedIndices: task.priority === 'required' ? [...task.correctIndices] : [],
        checkedRubricIds:
          task.priority === 'required' && task.rubricItems
            ? task.rubricItems.filter((r) => r.isKey).map((r) => r.id)
            : [],
        skipped: task.priority === 'bonus',
        timeSpentSeconds: 15,
      })
    );

    const attempt = evaluateMissionAttempt(mission, reqPerfectResults, 120);
    assert.equal(attempt.requiredScore.percent, 100);
    if (attempt.bonusScore.count > 0) {
      assert.equal(attempt.bonusScore.percent, 0);
    }

    const report = buildFinalCompetencyReport(
      MISSIONS,
      { [mission.id]: attempt },
      REQUIRED_COMPETENCIES,
      BONUS_COMPETENCIES
    );
    assert.equal(report.completedMissionsCount, 1);
    assert.equal(report.totalMissionsCount, 8);
    assert.equal(report.requiredScore.percent, 100);
    assert.equal(report.requiredSkills.length, 10);
    assert.equal(report.bonusSkills.length, 8);
    assert.ok(report.strengths.length > 0);
  });
});

describe('Mission curriculum integrity', () => {
  it('has 8 missions, 80 tasks, unique IDs, valid indices, all 7 formats, and full skill coverage', () => {
    assert.equal(MISSIONS.length, 8);
    assert.equal(TOTAL_MISSION_TASKS, 80);
    assert.equal(REQUIRED_COMPETENCIES.length, 10);
    assert.equal(BONUS_COMPETENCIES.length, 8);

    const taskIds = new Set<string>();
    const formatsSeen = new Set<TaskFormat>();
    const skillsSeen = new Set<string>();

    for (const mission of MISSIONS) {
      assert.equal(mission.tasks.length, 10, `${mission.id} should have 10 tasks`);
      for (const task of mission.tasks) {
        assert.equal(taskIds.has(task.id), false, `Duplicate task id: ${task.id}`);
        taskIds.add(task.id);
        formatsSeen.add(task.format);
        for (const tag of task.skillTags) skillsSeen.add(tag);

        assert.ok(task.options.length >= 3, `${task.id} needs >= 3 options`);
        assert.ok(task.correctIndices.length >= 1, `${task.id} needs >= 1 correct option`);
        for (const idx of task.correctIndices) {
          assert.ok(
            idx >= 0 && idx < task.options.length,
            `${task.id} correctIndex ${idx} out of bounds`
          );
        }
        if (task.rubricItems) {
          assert.ok(
            task.rubricItems.some((r) => r.isKey),
            `${task.id} rubric must have at least one key item`
          );
        }
      }
    }

    const allExpectedFormats: TaskFormat[] = [
      'single',
      'multi',
      'code_analysis',
      'sql_task',
      'practical_case',
      'architecture_case',
      'scenario',
    ];
    for (const fmt of allExpectedFormats) {
      assert.ok(formatsSeen.has(fmt), `Missing task format: ${fmt}`);
    }

    for (const req of REQUIRED_COMPETENCIES) {
      assert.ok(skillsSeen.has(req.id), `Required skill not covered: ${req.id}`);
    }
    for (const bonus of BONUS_COMPETENCIES) {
      assert.ok(skillsSeen.has(bonus.id), `Bonus skill not covered: ${bonus.id}`);
    }
  });
});
