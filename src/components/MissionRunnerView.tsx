import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Circle,
  Code2,
  Cpu,
  FastForward,
  FileText,
  Square,
  XCircle,
} from 'lucide-react';
import {
  DIFFICULTY_LABELS,
  DIMENSION_LABELS,
  FORMAT_LABELS,
  MissionAttemptSummary,
  MissionDefinition,
  MissionTaskResult,
} from '../types/missions';
import { evaluateMissionAttempt, getTaskMaxPoints, scoreMissionTask } from '../utils/missionScoring';
import { MissionPlanet } from './MissionPlanets';

interface MissionRunnerViewProps {
  mission: MissionDefinition;
  onCompleteMission: (summary: MissionAttemptSummary) => void;
  onExitToMap: () => void;
}

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г', 'Д', 'Е'];

export const MissionRunnerView: React.FC<MissionRunnerViewProps> = ({
  mission,
  onCompleteMission,
  onExitToMap,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [checkedRubricIds, setCheckedRubricIds] = useState<string[]>([]);
  const [noteText, setNoteText] = useState('');
  const [results, setResults] = useState<MissionTaskResult[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const taskStartRef = useRef<number>(Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  const task = mission.tasks[currentIndex];
  const isMultiSelect = Boolean(task.isMultiSelect) || task.correctIndices.length > 1;
  const maxPoints = getTaskMaxPoints(task);
  const currentResult = results[currentIndex] ?? null;
  const earnedTotal = useMemo(
    () => results.reduce((sum, r) => sum + r.earnedPoints, 0),
    [results]
  );

  useEffect(() => {
    const id = window.setInterval(() => setElapsedSeconds((prev) => prev + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    taskStartRef.current = Date.now();
  }, [currentIndex]);

  const handleToggleOption = (idx: number) => {
    if (currentResult) return;
    if (isMultiSelect) {
      setSelectedIndices((prev) =>
        prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx].sort((a, b) => a - b)
      );
    } else {
      setSelectedIndices([idx]);
    }
  };

  const handleToggleRubric = (id: string) => {
    if (currentResult) return;
    setCheckedRubricIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (skipped = false) => {
    if (currentResult) return;
    const spent = Math.max(1, Math.round((Date.now() - taskStartRef.current) / 1000));
    const scored = scoreMissionTask(task, {
      taskId: task.id,
      selectedIndices: skipped ? [] : selectedIndices,
      checkedRubricIds: skipped ? [] : checkedRubricIds,
      noteText: noteText.trim() || undefined,
      skipped,
      timeSpentSeconds: spent,
    });

    setResults((prev) => {
      const next = [...prev];
      next[currentIndex] = scored;
      return next;
    });
  };

  const handleNext = () => {
    if (!currentResult) return;
    if (currentIndex + 1 < mission.tasks.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedIndices([]);
      setCheckedRubricIds([]);
      setNoteText('');
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      const summary = evaluateMissionAttempt(mission, results, elapsedSeconds);
      onCompleteMission(summary);
    }
  };

  const progressPct = Math.round(
    ((currentIndex + (currentResult ? 1 : 0)) / mission.tasks.length) * 100
  );

  const canSubmit = selectedIndices.length > 0 || checkedRubricIds.length > 0;
  const correctSet = new Set(task.correctIndices);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div ref={topRef} className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-6 animate-mission-enter">
      {/* Top mission HUD */}
      <div className="space-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExitToMap}
              className="inline-flex items-center justify-center rounded-xl border border-[#38BDF8]/25 bg-[#071329] p-2 text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-white shrink-0"
              aria-label="Вернуться к карте миссий"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <MissionPlanet
              celestialType={mission.celestialType}
              accentHex={mission.accentHex}
              secondaryHex={mission.secondaryHex}
              size={40}
              className="shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs text-[#94A3B8] truncate">
                Миссия {mission.number} · {mission.planetName}
              </p>
              <h1 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC] truncate">
                {mission.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs sm:text-sm font-mono tabular-nums">
            <div>
              <span className="text-[#94A3B8]">Шаг </span>
              <span className="font-bold text-[#F8FAFC]">
                {currentIndex + 1}/{mission.tasks.length}
              </span>
            </div>
            <div>
              <span className="text-[#94A3B8]">Баллы </span>
              <span className="font-bold text-[#FBBF24]">{earnedTotal}</span>
            </div>
            <div className="hidden sm:block text-[#CBD5E1]">{formatTimer(elapsedSeconds)}</div>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0F1E3A]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              background: `linear-gradient(90deg, ${mission.accentHex}, #F59E0B)`,
            }}
          />
        </div>
      </div>

      {mission.computeNotice && currentIndex === 0 && !currentResult && (
        <div className="rounded-2xl border border-[#F59E0B]/28 bg-[#F59E0B]/8 px-4 py-3 text-xs text-[#FDE68A] flex items-start gap-2.5 leading-relaxed">
          <Cpu className="h-4 w-4 shrink-0 mt-0.5 text-[#FBBF24]" />
          <span>{mission.computeNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Main task workspace */}
        <div className="lg:col-span-9 space-y-5">
          <article className="space-panel-elevated rounded-3xl p-5 sm:p-7 space-y-6">
            {/* Inline task metadata (zero static pills) */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span
                className={`font-semibold ${
                  task.priority === 'required' ? 'text-[#38BDF8]' : 'text-[#A78BFA]'
                }`}
              >
                {task.priority === 'required' ? 'Обязательная' : 'Дополнительная'}
              </span>
              <span className="text-[#475569]">·</span>
              <span className="text-[#CBD5E1]">{FORMAT_LABELS[task.format]}</span>
              <span className="text-[#475569]">·</span>
              <span className="text-[#CBD5E1]">{DIMENSION_LABELS[task.dimension]}</span>
              <span className="text-[#475569]">·</span>
              <span className="text-[#FBBF24]">
                Сложность {task.difficulty}/3 ({DIFFICULTY_LABELS[task.difficulty]})
              </span>
              <span className="text-[#475569]">·</span>
              <span className="font-mono text-[#94A3B8] tabular-nums">макс. {maxPoints} б.</span>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC] leading-snug">
                {task.title}
              </h2>
              <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed whitespace-pre-line">
                {task.prompt}
              </p>
            </div>

            {task.caseContext && (
              <div className="rounded-2xl border border-[#38BDF8]/24 bg-[#07142C]/90 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Контекст кейса</span>
                </div>
                <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed whitespace-pre-line">
                  {task.caseContext}
                </p>
              </div>
            )}

            {task.codeSnippet && (
              <div className="rounded-2xl border border-[#1E3A5F] bg-[#030712] overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#1E3A5F]/80 bg-[#071124] px-4 py-2 text-[11px] font-mono text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1.5">
                    <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" />
                    {task.codeLanguage ?? 'code'}
                  </span>
                  <span>анализ фрагмента</span>
                </div>
                <pre className="p-4 text-xs sm:text-[13px] font-mono text-[#E2E8F0] overflow-x-auto leading-relaxed">
                  <code>{task.codeSnippet}</code>
                </pre>
              </div>
            )}

            {/* Answer options */}
            <div className="space-y-2.5">
              {isMultiSelect && !currentResult && (
                <p className="text-xs font-semibold text-[#22D3EE]">
                  Выберите все верные варианты (ошибочный выбор снижает частичный балл)
                </p>
              )}

              <div className="space-y-2.5">
                {task.options.map((opt, idx) => {
                  const isSelected = selectedIndices.includes(idx);
                  const isCorrectOpt = correctSet.has(idx);

                  let stateClass =
                    'border-[#1E3A5F]/90 bg-[#071226]/78 hover:border-[#38BDF8]/55 text-[#E2E8F0]';
                  if (!currentResult && isSelected) {
                    stateClass = 'border-[#38BDF8] bg-[#0C2346] text-[#FFFFFF]';
                  }
                  if (currentResult) {
                    if (isCorrectOpt && isSelected) {
                      stateClass = 'border-[#34D399] bg-[#064E3B]/45 text-[#ECFDF5]';
                    } else if (isCorrectOpt && !isSelected) {
                      stateClass = 'border-[#FBBF24]/80 bg-[#451A03]/40 text-[#FEF3C7]';
                    } else if (!isCorrectOpt && isSelected) {
                      stateClass = 'border-[#FB7185] bg-[#4C0519]/45 text-[#FFE4E6]';
                    } else {
                      stateClass = 'border-[#1E293B]/70 bg-[#060E1E]/60 text-[#94A3B8]';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={Boolean(currentResult)}
                      onClick={() => handleToggleOption(idx)}
                      className={`w-full rounded-2xl border p-3.5 sm:p-4 text-left transition-colors flex items-start gap-3 ${stateClass} disabled:cursor-default`}
                    >
                      <span className="mt-0.5 shrink-0">
                        {currentResult ? (
                          isCorrectOpt ? (
                            <CheckCircle2
                              className={`h-5 w-5 ${isSelected ? 'text-[#34D399]' : 'text-[#FBBF24]'}`}
                            />
                          ) : isSelected ? (
                            <XCircle className="h-5 w-5 text-[#FB7185]" />
                          ) : (
                            <Circle className="h-5 w-5 text-[#475569]" />
                          )
                        ) : isMultiSelect ? (
                          isSelected ? (
                            <CheckSquare className="h-5 w-5 text-[#38BDF8]" />
                          ) : (
                            <Square className="h-5 w-5 text-[#64748B]" />
                          )
                        ) : (
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border text-xs font-mono font-bold ${
                              isSelected
                                ? 'border-[#38BDF8] bg-[#38BDF8] text-[#040812]'
                                : 'border-[#334155] text-[#CBD5E1]'
                            }`}
                          >
                            {OPTION_LETTERS[idx] ?? idx + 1}
                          </span>
                        )}
                      </span>
                      <span className="text-xs sm:text-sm leading-relaxed flex-1">
                        {opt}
                        {currentResult && isCorrectOpt && !isSelected && (
                          <span className="block text-[11px] text-[#FDE68A] mt-1">
                            Пропущенный верный вариант
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional engineering rubric checklist for practical & architectural cases */}
            {task.rubricItems && task.rubricItems.length > 0 && (
              <div className="rounded-2xl border border-[#38BDF8]/22 bg-[#061124]/85 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#F8FAFC]">
                    Чек-лист инженерного решения (30% балла задания)
                  </p>
                  <span className="text-[11px] text-[#94A3B8]">
                    Отметь только корректные практики
                  </span>
                </div>
                <div className="space-y-2">
                  {task.rubricItems.map((item) => {
                    const checked = checkedRubricIds.includes(item.id);
                    let rowStyle = checked
                      ? 'border-[#38BDF8]/65 bg-[#0B2040] text-[#F8FAFC]'
                      : 'border-[#1E3A5F]/70 bg-[#050C1B] text-[#CBD5E1] hover:border-[#38BDF8]/40';

                    if (currentResult) {
                      if (item.isKey && checked) {
                        rowStyle = 'border-[#34D399]/75 bg-[#064E3B]/35 text-[#ECFDF5]';
                      } else if (item.isKey && !checked) {
                        rowStyle = 'border-[#FBBF24]/70 bg-[#451A03]/30 text-[#FEF3C7]';
                      } else if (!item.isKey && checked) {
                        rowStyle = 'border-[#FB7185]/75 bg-[#4C0519]/35 text-[#FFE4E6]';
                      } else {
                        rowStyle = 'border-[#1E293B]/70 bg-[#050C1B]/70 text-[#94A3B8]';
                      }
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={Boolean(currentResult)}
                        onClick={() => handleToggleRubric(item.id)}
                        className={`w-full rounded-xl border p-3 text-left text-xs leading-relaxed flex items-start gap-2.5 transition-colors disabled:cursor-default ${rowStyle}`}
                      >
                        {checked ? (
                          <CheckSquare className="h-4 w-4 shrink-0 mt-0.5 text-current" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 mt-0.5 text-[#64748B]" />
                        )}
                        <span className="flex-1">
                          {item.label}
                          {currentResult && (
                            <span className="block text-[11px] opacity-85 mt-0.5">
                              {item.isKey
                                ? checked
                                  ? 'Обязательный пункт — учтено'
                                  : 'Обязательный пункт — пропущено'
                                : checked
                                  ? 'Антипаттерн — снижает балл'
                                  : 'Антипаттерн — корректно не выбрано'}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional free-form notes for case reasoning */}
            {task.notePrompt && (
              <div className="space-y-2">
                <label
                  htmlFor={`note-${task.id}`}
                  className="block text-xs font-semibold text-[#94A3B8]"
                >
                  {task.notePrompt} (необязательно, сохраняется в попытке)
                </label>
                <textarea
                  id={`note-${task.id}`}
                  rows={3}
                  disabled={Boolean(currentResult)}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Зафиксируй свои шаги, компромиссы или ключевые проверки..."
                  className="w-full rounded-2xl border border-[#1E3A5F] bg-[#040A17] px-4 py-3 text-xs sm:text-sm text-[#E2E8F0] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none disabled:opacity-75"
                />
              </div>
            )}

            {/* Actions */}
            {!currentResult ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#334155] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#64748B] hover:text-white"
                >
                  <FastForward className="h-4 w-4" />
                  <span>Пропустить</span>
                </button>
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => handleSubmit(false)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#F59E0B] px-6 py-2.5 text-sm font-bold text-[#040812] transition-colors hover:bg-[#FBBF24] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>Проверить ответ</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-2 border-t border-[#1E3A5F]/70 animate-mission-enter">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {currentResult.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-[#34D399]" />
                    ) : currentResult.isPartial ? (
                      <AlertTriangle className="h-5 w-5 text-[#FBBF24]" />
                    ) : (
                      <XCircle className="h-5 w-5 text-[#FB7185]" />
                    )}
                    <span className="font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
                      {currentResult.skipped
                        ? 'Пропущено'
                        : currentResult.isCorrect
                          ? 'Верно'
                          : currentResult.isPartial
                            ? 'Частично верно'
                            : 'Неверно'}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#FBBF24] tabular-nums">
                    +{currentResult.earnedPoints} / {currentResult.maxPoints} б.
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
                  {task.explanation}
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-[#38BDF8]/20 bg-[#061024]/80 p-3 space-y-1">
                    <p className="font-semibold text-[#38BDF8] inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" />
                      Тема для углубления
                    </p>
                    <p className="text-[#CBD5E1] leading-relaxed">{task.deepDiveTopic}</p>
                  </div>
                  <div className="rounded-xl border border-[#F59E0B]/20 bg-[#061024]/80 p-3 space-y-1">
                    <p className="font-semibold text-[#FBBF24]">Рекомендация</p>
                    <p className="text-[#CBD5E1] leading-relaxed">{task.recommendation}</p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#38BDF8] px-6 py-3 text-sm font-bold text-[#040812] transition-colors hover:bg-[#7DD3FC]"
                  >
                    <span>
                      {currentIndex + 1 < mission.tasks.length
                        ? 'Следующее задание'
                        : 'Завершить миссию'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </article>
        </div>

        {/* Flight map sidebar */}
        <aside className="space-panel rounded-2xl p-4 lg:col-span-3 space-y-3">
          <p className="text-xs font-semibold text-[#94A3B8]">
            Маршрут миссии ({results.filter(Boolean).length}/{mission.tasks.length})
          </p>
          <ol className="space-y-1.5">
            {mission.tasks.map((t, idx) => {
              const r = results[idx];
              const isCurrent = idx === currentIndex;
              return (
                <li
                  key={t.id}
                  className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs border ${
                    isCurrent
                      ? 'border-[#38BDF8]/65 bg-[#0C2042] text-[#FFFFFF] font-semibold'
                      : 'border-transparent text-[#94A3B8]'
                  }`}
                >
                  <span className="truncate">
                    {idx + 1}. {t.title}
                  </span>
                  <span className="font-mono text-[11px] shrink-0 tabular-nums">
                    {r ? (
                      r.isCorrect ? (
                        <span className="text-[#34D399]">{r.earnedPoints}</span>
                      ) : r.isPartial ? (
                        <span className="text-[#FBBF24]">{r.earnedPoints}</span>
                      ) : (
                        <span className="text-[#FB7185]">0</span>
                      )
                    ) : (
                      ''
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
};
