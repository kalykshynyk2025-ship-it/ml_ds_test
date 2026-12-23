import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Map,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  BONUS_COMPETENCIES,
  MISSION_MAP,
  MISSIONS,
  REQUIRED_COMPETENCIES,
} from '../data/missions';
import { SavedProgress } from '../types/game';
import {
  AssessmentDimension,
  COMPETENCY_LEVEL_COLORS,
  DIFFICULTY_LABELS,
  DIMENSION_LABELS,
  MissionDifficulty,
  MissionId,
  SkillEvaluation,
} from '../types/missions';
import { buildFinalCompetencyReport } from '../utils/missionScoring';
import { CodexView } from './CodexView';
import { MissionPlanet } from './MissionPlanets';
import { RecordsView } from './RecordsView';

type ReportTab = 'competencies' | 'records' | 'codex';

interface MissionReportViewProps {
  progress: SavedProgress;
  focusMissionId: MissionId | null;
  onClearFocus: () => void;
  onStartMission: (missionId: MissionId) => void;
  onOpenMap: () => void;
  onResetProgress: () => void;
}

const STATUS_LABELS: Record<SkillEvaluation['status'], { text: string; color: string }> = {
  confirmed: { text: 'Подтверждено', color: 'text-[#34D399]' },
  in_progress: { text: 'В процессе', color: 'text-[#FBBF24]' },
  gap: { text: 'Пробел', color: 'text-[#FB7185]' },
  not_tested: { text: 'Не проверено', color: 'text-[#94A3B8]' },
};

const DIMENSION_ORDER: AssessmentDimension[] = ['theory', 'practice', 'architecture', 'engineering'];
const DIFFICULTY_ORDER: MissionDifficulty[] = [1, 2, 3];

export const MissionReportView: React.FC<MissionReportViewProps> = ({
  progress,
  focusMissionId,
  onClearFocus,
  onStartMission,
  onOpenMap,
  onResetProgress,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('competencies');
  const [copied, setCopied] = useState(false);

  const missionResults = progress.missionResults ?? {};

  const report = useMemo(
    () =>
      buildFinalCompetencyReport(
        MISSIONS,
        missionResults,
        REQUIRED_COMPETENCIES,
        BONUS_COMPETENCIES
      ),
    [missionResults]
  );

  const focusMission = focusMissionId ? MISSION_MAP[focusMissionId] : null;
  const focusAttempt = focusMissionId ? missionResults[focusMissionId] : null;
  const nextMission = useMemo(() => {
    if (!focusMission) return null;
    const idx = MISSIONS.findIndex((m) => m.id === focusMission.id);
    if (idx < 0 || idx + 1 >= MISSIONS.length) return null;
    return MISSIONS[idx + 1];
  }, [focusMission]);

  const handleCopyMarkdown = async () => {
    const lines: string[] = [
      '# Итоговый отчёт «Сказания о Данных» (AI/ML и Python)',
      '',
      `- Пройдено миссий: ${report.completedMissionsCount} / ${report.totalMissionsCount}`,
      `- Общий балл: ${report.overallPercent !== null ? `${report.overallPercent}%` : '—'} (${report.overallEarned}/${report.overallMax})`,
      `- Уровень: ${report.overallPercent !== null ? report.overallLevel : 'Не определён'}`,
      `- Обязательные компетенции: ${report.requiredScore.percent !== null ? `${report.requiredScore.percent}%` : '—'}`,
      `- Дополнительные преимущества: ${report.bonusScore.percent !== null ? `${report.bonusScore.percent}%` : '—'}`,
      '',
    ];
    if (report.levelCapReason) {
      lines.push(`> ${report.levelCapReason}`, '');
    }
    lines.push('## Результаты по миссиям');
    for (const m of MISSIONS) {
      const a = missionResults[m.id];
      lines.push(
        `- Миссия ${m.number} (${m.shortTitle}): ${a ? `${a.percent}% · ${a.level}` : 'не пройдена'}`
      );
    }
    lines.push('', '## Обязательные компетенции');
    for (const s of report.requiredSkills) {
      lines.push(`- ${s.descriptor.label}: ${s.percent !== null ? `${s.percent}%` : '—'} (${STATUS_LABELS[s.status].text})`);
    }
    lines.push('', '## Дополнительные преимущества');
    for (const s of report.bonusSkills) {
      lines.push(`- ${s.descriptor.label}: ${s.percent !== null ? `${s.percent}%` : '—'} (${STATUS_LABELS[s.status].text})`);
    }
    if (report.gaps.length > 0) {
      lines.push('', '## Пробелы', ...report.gaps.map((g) => `- ${g}`));
    }
    if (report.recommendations.length > 0) {
      lines.push('', '## Рекомендации', ...report.recommendations.map((r) => `- ${r}`));
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-6 animate-mission-enter">
      {/* Header + segmented tabs */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#38BDF8]">
            Итоговый центр · AI/ML оценка, рекорды орбит и справочник
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC] mt-1">
            {activeTab === 'competencies'
              ? 'Финальный отчёт компетенций'
              : activeTab === 'records'
                ? 'Рекорды классических орбит'
                : 'Справочник вопросов (390)'}
          </h1>
        </div>

        <div className="inline-flex rounded-2xl border border-[#38BDF8]/25 bg-[#061024]/90 p-1 text-xs font-semibold self-start">
          {(
            [
              { id: 'competencies', label: 'Отчёт AI/ML' },
              { id: 'records', label: 'Рекорды орбит' },
              { id: 'codex', label: 'Справочник' },
            ] as { id: ReportTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-3.5 py-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#38BDF8] text-[#040812]'
                  : 'text-[#CBD5E1] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'records' && (
        <RecordsView progress={progress} onResetProgress={onResetProgress} />
      )}

      {activeTab === 'codex' && <CodexView />}

      {activeTab === 'competencies' && (
        <div className="space-y-6">
          {/* Post-mission summary banner if just completed */}
          {focusMission && focusAttempt && (
            <section className="space-panel-elevated rounded-3xl p-5 sm:p-6 border border-[#34D399]/35 space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <MissionPlanet
                    celestialType={focusMission.celestialType}
                    accentHex={focusMission.accentHex}
                    secondaryHex={focusMission.secondaryHex}
                    size={58}
                    className="shrink-0"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#34D399]">
                      Миссия {focusMission.number} завершена
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
                      {focusMission.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#CBD5E1] mt-0.5 font-mono tabular-nums">
                      Результат: {focusAttempt.percent}% ({focusAttempt.earnedPoints}/{focusAttempt.maxPoints} б.) ·{' '}
                      <span
                        className="font-sans font-semibold"
                        style={{ color: COMPETENCY_LEVEL_COLORS[focusAttempt.level] }}
                      >
                        {focusAttempt.level}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onStartMission(focusMission.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#38BDF8]/35 bg-[#08152D] px-4 py-2 text-xs font-semibold text-[#E2E8F0] hover:border-[#38BDF8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Пройти заново
                  </button>
                  {nextMission && (
                    <button
                      type="button"
                      onClick={() => onStartMission(nextMission.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#040812] hover:bg-[#FBBF24]"
                    >
                      <span>Миссия {nextMission.number}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClearFocus}
                    className="inline-flex items-center rounded-xl px-3 py-2 text-xs text-[#94A3B8] hover:text-white"
                  >
                    Скрыть
                  </button>
                </div>
              </div>

              {focusAttempt.levelCapReason && (
                <p className="text-xs text-[#FDE68A] flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#FBBF24]" />
                  <span>{focusAttempt.levelCapReason}</span>
                </p>
              )}
            </section>
          )}

          {/* Overall summary metrics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-panel rounded-2xl p-5 space-y-1">
              <p className="text-xs text-[#94A3B8]">Общий балл</p>
              <p className="font-mono text-3xl font-bold text-[#F8FAFC] tabular-nums">
                {report.overallPercent !== null ? `${report.overallPercent}%` : '—'}
              </p>
              <p className="text-xs text-[#94A3B8] font-mono tabular-nums">
                {report.overallEarned} / {report.overallMax} б. · {report.completedMissionsCount}/{report.totalMissionsCount} миссий
              </p>
            </div>

            <div className="space-panel rounded-2xl p-5 space-y-1">
              <p className="text-xs text-[#94A3B8]">Оценка уровня</p>
              <p
                className="font-display text-2xl font-bold"
                style={{ color: COMPETENCY_LEVEL_COLORS[report.overallLevel] }}
              >
                {report.overallPercent !== null ? report.overallLevel : 'Нет данных'}
              </p>
              <p className="text-xs text-[#94A3B8]">
                Без завышения по лёгкой теории
              </p>
            </div>

            <div className="space-panel rounded-2xl p-5 space-y-1">
              <p className="text-xs text-[#38BDF8] font-semibold">Обязательные компетенции</p>
              <p className="font-mono text-3xl font-bold text-[#38BDF8] tabular-nums">
                {report.requiredScore.percent !== null ? `${report.requiredScore.percent}%` : '—'}
              </p>
              <p className="text-xs text-[#94A3B8] font-mono tabular-nums">
                {report.requiredSkills.filter((s) => s.status === 'confirmed').length} / {report.requiredSkills.length} подтверждено
              </p>
            </div>

            <div className="space-panel rounded-2xl p-5 space-y-1">
              <p className="text-xs text-[#A78BFA] font-semibold">Дополнительные преимущества</p>
              <p className="font-mono text-3xl font-bold text-[#A78BFA] tabular-nums">
                {report.bonusScore.percent !== null ? `${report.bonusScore.percent}%` : '—'}
              </p>
              <p className="text-xs text-[#94A3B8] font-mono tabular-nums">
                {report.bonusSkills.filter((s) => s.status === 'confirmed').length} / {report.bonusSkills.length} подтверждено
              </p>
            </div>
          </section>

          {report.levelCapReason && (
            <div className="rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/8 p-4 text-xs sm:text-sm text-[#FDE68A] flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#FBBF24]" />
              <span>{report.levelCapReason}</span>
            </div>
          )}

          {/* Export / Map actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenMap}
              className="inline-flex items-center gap-2 rounded-xl border border-[#38BDF8]/30 bg-[#08152D] px-4 py-2 text-xs sm:text-sm font-semibold text-[#E2E8F0] hover:border-[#38BDF8]"
            >
              <Map className="h-4 w-4 text-[#38BDF8]" />
              <span>К карте 8 миссий</span>
            </button>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-2 rounded-xl border border-[#38BDF8]/30 bg-[#08152D] px-4 py-2 text-xs sm:text-sm font-semibold text-[#E2E8F0] hover:border-[#38BDF8]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#34D399]" />
                  <span>Отчёт скопирован</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#38BDF8]" />
                  <span>Скопировать Markdown</span>
                </>
              )}
            </button>
          </div>

          {/* 4-dimension & difficulty breakdown */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-panel rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                Оценка по 4 измерениям
              </h2>
              <div className="space-y-3">
                {DIMENSION_ORDER.map((dim) => {
                  const bucket = report.dimensions[dim];
                  const pct = bucket.percent ?? 0;
                  return (
                    <div key={dim} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#E2E8F0] font-medium">{DIMENSION_LABELS[dim]}</span>
                        <span className="font-mono text-[#CBD5E1] tabular-nums">
                          {bucket.percent !== null ? `${bucket.percent}% (${bucket.count} зад.)` : 'не проверено'}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#0F1E3A] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] to-[#38BDF8] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-panel rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                Результаты по сложности
              </h2>
              <div className="space-y-3">
                {DIFFICULTY_ORDER.map((diff) => {
                  const bucket = report.difficultyScores[diff];
                  const pct = bucket.percent ?? 0;
                  return (
                    <div key={diff} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#E2E8F0] font-medium">
                          Уровень {diff} · {DIFFICULTY_LABELS[diff]}
                        </span>
                        <span className="font-mono text-[#CBD5E1] tabular-nums">
                          {bucket.percent !== null ? `${bucket.percent}% (${bucket.count} зад.)` : 'не проверено'}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#0F1E3A] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Per-mission results with repeat buttons */}
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Результаты по миссиям
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {MISSIONS.map((m) => {
                const attempt = missionResults[m.id];
                return (
                  <div
                    key={m.id}
                    className="space-panel rounded-2xl p-4 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <MissionPlanet
                          celestialType={m.celestialType}
                          accentHex={m.accentHex}
                          secondaryHex={m.secondaryHex}
                          size={40}
                        />
                        <span className="font-mono text-sm font-bold tabular-nums text-[#F8FAFC]">
                          {attempt ? `${attempt.percent}%` : '—'}
                        </span>
                      </div>
                      <h3 className="font-display text-xs font-bold text-[#F8FAFC] leading-snug">
                        {m.number}. {m.shortTitle}
                      </h3>
                      <p className="text-xs text-[#94A3B8]">
                        {attempt ? (
                          <span style={{ color: COMPETENCY_LEVEL_COLORS[attempt.level] }}>
                            {attempt.level}
                          </span>
                        ) : (
                          'Не пройдена'
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartMission(m.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8]/30 bg-[#08152D] px-3 py-2 text-xs font-semibold text-[#E2E8F0] hover:border-[#38BDF8]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{attempt ? 'Пройти заново' : 'Начать миссию'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Strictly separated Required vs Bonus competencies */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#38BDF8]" />
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                  Обязательные компетенции ({report.requiredSkills.length})
                </h2>
              </div>
              <ul className="divide-y divide-[#1E3A5F]/60">
                {report.requiredSkills.map((sk) => {
                  const st = STATUS_LABELS[sk.status];
                  return (
                    <li key={sk.descriptor.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#F8FAFC]">{sk.descriptor.label}</span>
                        <span className={`font-mono font-semibold whitespace-nowrap tabular-nums ${st.color}`}>
                          {sk.percent !== null ? `${sk.percent}% · ` : ''}
                          {st.text}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#94A3B8] leading-snug">
                        {sk.descriptor.description}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#A78BFA]" />
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                  Дополнительные преимущества ({report.bonusSkills.length})
                </h2>
              </div>
              <ul className="divide-y divide-[#1E3A5F]/60">
                {report.bonusSkills.map((sk) => {
                  const st = STATUS_LABELS[sk.status];
                  return (
                    <li key={sk.descriptor.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#F8FAFC]">{sk.descriptor.label}</span>
                        <span className={`font-mono font-semibold whitespace-nowrap tabular-nums ${st.color}`}>
                          {sk.percent !== null ? `${sk.percent}% · ` : ''}
                          {st.text}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#94A3B8] leading-snug">
                        {sk.descriptor.description}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* Strengths, Gaps, Recommendations & Deep-dive topics */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-panel rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#34D399] inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Сильные стороны
              </h2>
              {report.strengths.length > 0 ? (
                <ul className="space-y-2 text-xs text-[#E2E8F0] leading-relaxed">
                  {report.strengths.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  Пройди хотя бы одну миссию на 75%+, чтобы зафиксировать сильные стороны.
                </p>
              )}
            </div>

            <div className="space-panel rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#FB7185] inline-flex items-center gap-2">
                <Target className="h-4 w-4" />
                Пробелы в знаниях
              </h2>
              {report.gaps.length > 0 ? (
                <ul className="space-y-2 text-xs text-[#E2E8F0] leading-relaxed">
                  {report.gaps.map((g) => (
                    <li key={g}>• {g}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  {report.completedMissionsCount === 0
                    ? 'Пробелы появятся после прохождения первых миссий.'
                    : 'Критичных пробелов в пройденных миссиях пока не найдено.'}
                </p>
              )}
            </div>

            <div className="space-panel rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#FBBF24] inline-flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Рекомендации по обучению
              </h2>
              {report.recommendations.length > 0 ? (
                <ul className="space-y-2 text-xs text-[#E2E8F0] leading-relaxed">
                  {report.recommendations.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  После завершения миссий здесь соберутся конкретные шаги по улучшению.
                </p>
              )}
            </div>

            <div className="space-panel rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#38BDF8] inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Темы для углублённого изучения
              </h2>
              {report.deepDiveTopics.length > 0 ? (
                <ul className="space-y-2 text-xs text-[#E2E8F0] leading-relaxed">
                  {report.deepDiveTopics.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  Список тем формируется автоматически по заданиям с баллом ниже 75%.
                </p>
              )}
            </div>
          </section>

          <div className="space-panel rounded-2xl p-4 flex items-start gap-3 text-xs text-[#CBD5E1] leading-relaxed">
            <Cpu className="h-4 w-4 text-[#FBBF24] shrink-0 mt-0.5" />
            <p>
              Напоминание: тяжёлое обучение ASR, RL/PPO/GRPO и запуск GPU-инференса (vLLM, SGLang)
              не выполняются на Vercel — оценка отражает инженерное понимание и архитектурные
              решения.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
