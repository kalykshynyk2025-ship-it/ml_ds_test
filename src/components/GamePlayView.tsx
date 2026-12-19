import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  SkipForward,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { LEVEL_META_MAP } from '../data/levelsMeta';
import { REALM_MAP, REALMS } from '../data/realms';
import { AnswerRecord, GameState, Question } from '../types/game';
import { AnswerInsightModal } from './AnswerInsightModal';
import { RealmEmblem } from './RealmEmblems';
import { SpaceIcon } from './SpaceIcons';

interface GamePlayViewProps {
  questions: Question[];
  level: number;
  currentIndex: number;
  answers: AnswerRecord[];
  score: number;
  streak: number;
  timed: boolean;
  secondsLeft: number;
  gameState: GameState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTogglePause: () => void;
  onSubmitAnswer: (selectedIndex: number | null, usedHint: boolean) => void;
  onNextQuestion: () => void;
  onExitToMenu: () => void;
}

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г'];

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const GamePlayView: React.FC<GamePlayViewProps> = ({
  questions,
  level,
  currentIndex,
  answers,
  score,
  streak,
  timed,
  secondsLeft,
  gameState,
  soundEnabled,
  onToggleSound,
  onTogglePause,
  onSubmitAnswer,
  onNextQuestion,
  onExitToMenu,
}) => {
  const question = questions[currentIndex];
  const realm = REALM_MAP[question.realmId];
  const levelInfo = LEVEL_META_MAP[level];
  const existingAnswer = answers.find((a) => a.questionId === question.id);
  const isSubmitted = Boolean(existingAnswer);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [insightOptionIndex, setInsightOptionIndex] = useState<number | null>(null);

  useEffect(() => {
    setSelectedOption(null);
    setHintRevealed(false);
    setInsightOptionIndex(null);
  }, [question.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING' || insightOptionIndex !== null) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (!isSubmitted && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < question.options.length) {
          setSelectedOption(idx);
        }
      } else if (e.key === 'Enter') {
        if (!isSubmitted && selectedOption !== null) {
          e.preventDefault();
          onSubmitAnswer(selectedOption, hintRevealed);
        } else if (isSubmitted) {
          e.preventDefault();
          onNextQuestion();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    gameState,
    insightOptionIndex,
    isSubmitted,
    selectedOption,
    hintRevealed,
    question.options.length,
    onSubmitAnswer,
    onNextQuestion,
  ]);

  const progressPercent = Math.round(
    ((currentIndex + (isSubmitted ? 1 : 0)) / questions.length) * 100
  );
  const isLast = currentIndex === questions.length - 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Compact Space Mission HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#38BDF8]/20 pb-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
          <div className="inline-flex items-center gap-1.5">
            <SpaceIcon name="planet" size={18} />
            <span className="text-[#94A3B8]">Орбита </span>
            <span className="font-mono font-bold text-[#38BDF8] tabular-nums">{level}</span>
            {levelInfo && (
              <span className="hidden sm:inline text-xs text-[#94A3B8]">
                · {levelInfo.difficultyLabel}
              </span>
            )}
          </div>
          <div>
            <span className="text-[#94A3B8]">Миссия </span>
            <span className="font-mono font-bold text-[#F8FAFC] tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
            </span>
          </div>
          <div>
            <span className="text-[#94A3B8]">Очки </span>
            <span className="font-mono font-bold text-[#FBBF24] tabular-nums">
              {score.toLocaleString('ru-RU')}
            </span>
          </div>
          <div>
            <span className="text-[#94A3B8]">Серия </span>
            <span className="font-mono font-bold text-[#2DD4BF] tabular-nums">{streak}</span>
          </div>
          {timed && (
            <div>
              <span className="text-[#94A3B8]">Время </span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  secondsLeft <= 120 ? 'text-[#FB923C]' : 'text-[#F8FAFC]'
                }`}
              >
                {formatTimer(secondsLeft)}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3A5F] bg-[#081329] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F8FAFC]"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Звук' : 'Без звука'}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3A5F] bg-[#081329] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#F59E0B] hover:text-[#FBBF24]"
          >
            {gameState === 'PAUSED' ? (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Продолжить</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Пауза</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Visual Orbital Progress Trajectory with Moving Rocket */}
      <div className="relative mt-5 mb-2">
        <div className="flex items-center justify-between text-[11px] font-medium text-[#94A3B8] mb-1.5">
          <span>Прогресс экспедиции</span>
          <span className="font-mono text-[#38BDF8] tabular-nums">{progressPercent}%</span>
        </div>
        <div className="relative h-2 w-full rounded-full bg-[#0E1E3A]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#22D3EE] to-[#F59E0B] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-300"
            style={{ left: `${Math.max(2, Math.min(98, progressPercent))}%` }}
          >
            <SpaceIcon name="rocket" size={24} className="rotate-45" />
          </div>
        </div>
      </div>

      {gameState === 'PAUSED' ? (
        <div className="mt-8 rounded-3xl space-panel-elevated p-8 text-center">
          <div className="flex justify-center mb-3">
            <SpaceIcon name="astronaut" size={52} />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
            Экспедиция на паузе
          </h2>
          <p className="mt-2 text-sm text-[#CBD5E1]">
            {timed
              ? 'Таймер остановлен. Можно отдохнуть и вернуться к заданию.'
              : 'Продолжайте, когда будете готовы.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3 text-sm font-bold text-[#040812] transition-colors hover:bg-[#FBBF24]"
            >
              <SpaceIcon name="rocket" size={18} />
              <span>Продолжить миссию</span>
            </button>
            <button
              type="button"
              onClick={onExitToMenu}
              className="rounded-xl border border-[#1E3A5F] bg-[#0B1730] px-6 py-3 text-sm font-semibold text-[#F8FAFC] transition-colors hover:border-[#38BDF8]"
            >
              Выйти в меню
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div
              key={question.id}
              className="animate-mission-enter rounded-3xl space-panel-elevated p-5 sm:p-8"
            >
              {/* Realm & Mission Header */}
              <div className="flex items-center gap-4 border-b border-[#1E3A5F]/70 pb-5">
                <div className="shrink-0 rounded-2xl border border-[#1E3A5F] bg-[#050C1B] p-2">
                  <RealmEmblem realmId={realm.id} color={realm.accentHex} size={42} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#94A3B8]">
                    <span className="font-semibold" style={{ color: realm.accentHex }}>
                      {realm.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{realm.guardian}</span>
                    <span aria-hidden="true">·</span>
                    <span>{question.topicName}</span>
                    {question.fromSourceTest && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#FBBF24]">Из базового теста</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#CBD5E1] leading-relaxed">{realm.loreSummary}</p>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3">
                <SpaceIcon name="comet" size={26} className="mt-0.5 hidden sm:block" />
                <h2 className="text-lg font-bold leading-snug text-[#F8FAFC] sm:text-2xl text-balance">
                  {question.prompt}
                </h2>
              </div>

              {question.codeSnippet && (
                <pre className="mt-4 overflow-x-auto rounded-2xl border border-[#1E3A5F] bg-[#030710] p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#7DD3FC]">
                  <code>{question.codeSnippet}</code>
                </pre>
              )}

              <p className="mt-4 text-xs text-[#94A3B8]">
                Выберите вариант ответа или нажмите «Не понял» для простого разбора с примерами из
                бизнеса, театра и культуры.
              </p>

              {/* Options List */}
              <div className="mt-3 space-y-3" role="radiogroup" aria-label="Варианты ответа">
                {question.options.map((opt, idx) => {
                  const isSelected = isSubmitted
                    ? existingAnswer?.selectedIndex === idx
                    : selectedOption === idx;
                  const isCorrectOption = idx === question.correctIndex;

                  let rowClasses =
                    'border-[#1E3A5F] bg-[#071124]/90 hover:border-[#38BDF8] hover:bg-[#0D1F40] text-[#F1F5F9]';
                  let markerClasses = 'border-[#2D507A] text-[#38BDF8] bg-[#040914]';

                  if (!isSubmitted && isSelected) {
                    rowClasses =
                      'border-[#38BDF8] bg-[#0E294D] text-[#F8FAFC] ring-1 ring-[#38BDF8]/50';
                    markerClasses = 'border-[#38BDF8] bg-[#38BDF8] text-[#040812]';
                  } else if (isSubmitted) {
                    if (isCorrectOption) {
                      rowClasses =
                        'border-[#14B8A6] bg-[#0B2E31] text-[#CCFBF1] hover:bg-[#0E3A3E]';
                      markerClasses = 'border-[#2DD4BF] bg-[#2DD4BF] text-[#040812]';
                    } else if (isSelected && !isCorrectOption) {
                      rowClasses =
                        'border-[#FB923C] bg-[#3A1C12] text-[#FFEDD5] hover:bg-[#472216]';
                      markerClasses = 'border-[#FB923C] bg-[#FB923C] text-[#040812]';
                    } else {
                      rowClasses =
                        'border-[#172C49] bg-[#060E1E]/80 text-[#94A3B8] hover:border-[#38BDF8]/60 hover:text-[#E2E8F0]';
                    }
                  }

                  return (
                    <div
                      key={idx}
                      className={`flex min-h-[58px] w-full items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 sm:px-4 transition-all duration-150 ${rowClasses}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!isSubmitted) {
                            setSelectedOption(idx);
                          } else {
                            setInsightOptionIndex(idx);
                          }
                        }}
                        className="flex flex-1 items-center gap-3.5 text-left min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${markerClasses}`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-sm sm:text-[15px] font-medium leading-snug">
                          {opt}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-2">
                        {isSubmitted && isCorrectOption && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#2DD4BF]">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Верно</span>
                          </span>
                        )}
                        {isSubmitted && isSelected && !isCorrectOption && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#FB923C]">
                            <XCircle className="h-4 w-4" />
                            <span>Ошибка</span>
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInsightOptionIndex(idx);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#2A4C78] bg-[#040B1A] px-2.5 py-1.5 text-[11px] font-semibold text-[#7DD3FC] whitespace-nowrap transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#040812]"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          <span>Не понял</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!isSubmitted && (
                <div className="mt-5">
                  {!hintRevealed ? (
                    <button
                      type="button"
                      onClick={() => setHintRevealed(true)}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[#FBBF24] hover:text-[#FDE68A] transition-colors"
                    >
                      <SpaceIcon name="ufo" size={18} />
                      <span>Открыть подсказку хранителя (−25% к баллам за вопрос)</span>
                    </button>
                  ) : (
                    <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/[0.08] px-4 py-3 text-xs sm:text-sm text-[#FEF3C7] leading-relaxed">
                      <span className="font-bold text-[#FBBF24]">
                        Подсказка ({realm.guardian}):{' '}
                      </span>
                      {question.mythHint}
                    </div>
                  )}
                </div>
              )}

              {isSubmitted && existingAnswer && (
                <div
                  className={`mt-6 rounded-2xl border p-4 sm:p-5 ${
                    existingAnswer.isCorrect
                      ? 'border-[#14B8A6]/55 bg-[#0A292C]/80'
                      : 'border-[#FB923C]/55 bg-[#311810]/80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {existingAnswer.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[#2DD4BF]" />
                          <span className="text-[#2DD4BF]">Миссия выполнена верно</span>
                        </>
                      ) : existingAnswer.selectedIndex === null ? (
                        <>
                          <SkipForward className="h-4 w-4 text-[#FBBF24]" />
                          <span className="text-[#FBBF24]">Задание пропущено</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-[#FB923C]" />
                          <span className="text-[#FB923C]">Курс выбран неверно</span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-xs font-bold text-[#F8FAFC] tabular-nums">
                      +{existingAnswer.pointsEarned} очков
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#E2E8F0]">
                    {question.explanation}
                  </p>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setInsightOptionIndex(question.correctIndex)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#040812] transition-colors hover:bg-[#FBBF24]"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>Не понял — разобрать просто, для бизнеса и театра</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E3A5F]/70 pt-5">
                {!isSubmitted ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onSubmitAnswer(null, hintRevealed)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3A5F] bg-[#081329] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F8FAFC]"
                    >
                      <SkipForward className="h-4 w-4" />
                      <span>Пропустить</span>
                    </button>

                    <button
                      type="button"
                      disabled={selectedOption === null}
                      onClick={() => {
                        if (selectedOption !== null) {
                          onSubmitAnswer(selectedOption, hintRevealed);
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-2.5 text-sm font-bold text-[#040812] transition-colors hover:bg-[#FBBF24] disabled:cursor-not-allowed disabled:bg-[#1E293B] disabled:text-[#64748B]"
                    >
                      <SpaceIcon name="rocket" size={18} />
                      <span>Ответить</span>
                    </button>
                  </>
                ) : (
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="hidden sm:inline text-xs text-[#94A3B8]">
                      Enter — дальше · Клик по варианту — подробный разбор
                    </span>
                    <button
                      type="button"
                      onClick={onNextQuestion}
                      className="ml-auto inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] px-6 py-2.5 text-sm font-bold text-[#040812] transition-colors hover:bg-[#7DD3FC]"
                    >
                      <span>{isLast ? 'Завершить экспедицию' : 'Следующая миссия'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-3xl space-panel p-5">
              <div className="flex items-center gap-2.5">
                <SpaceIcon name="satellite" size={24} />
                <div>
                  <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
                    Карта полёта
                  </h3>
                  <p className="text-xs text-[#94A3B8]">
                    Орбита {level} · {questions.length} заданий
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {questions.map((q, i) => {
                  const ans = answers.find((a) => a.questionId === q.id);
                  const isCurrent = i === currentIndex;
                  let cellStyle = 'border-[#1E3A5F] bg-[#060E1F] text-[#94A3B8]';
                  if (ans) {
                    if (ans.isCorrect) {
                      cellStyle = 'border-[#2DD4BF] bg-[#14B8A6] text-[#040812]';
                    } else if (ans.selectedIndex === null) {
                      cellStyle = 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#FBBF24]';
                    } else {
                      cellStyle = 'border-[#FB923C] bg-[#FB923C] text-[#040812]';
                    }
                  } else if (isCurrent) {
                    cellStyle =
                      'border-[#38BDF8] bg-[#38BDF8]/20 text-[#38BDF8] ring-2 ring-[#38BDF8]/30';
                  }

                  return (
                    <div
                      key={q.id}
                      title={`${REALM_MAP[q.realmId].name} · ${q.topicName}`}
                      className={`flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-bold tabular-nums ${cellStyle}`}
                    >
                      {i + 1}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-[#1E3A5F]/70 pt-4">
                <div className="text-xs font-semibold text-[#38BDF8] mb-3">
                  Миры на маршруте
                </div>
                <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                  {REALMS.filter((r) => questions.some((q) => q.realmId === r.id)).map((r) => {
                    const realmQs = questions.filter((q) => q.realmId === r.id);
                    const realmAns = realmQs
                      .map((q) => answers.find((a) => a.questionId === q.id))
                      .filter(Boolean) as AnswerRecord[];
                    const correctInRealm = realmAns.filter((a) => a.isCorrect).length;
                    const isActiveRealm = question.realmId === r.id;

                    return (
                      <div
                        key={r.id}
                        className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs ${
                          isActiveRealm
                            ? 'bg-[#0F2344] font-semibold text-[#F8FAFC] border border-[#38BDF8]/35'
                            : 'text-[#CBD5E1]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <RealmEmblem
                            realmId={r.id}
                            color={r.accentHex}
                            size={20}
                            className="shrink-0"
                          />
                          <span className="truncate">{r.name}</span>
                        </div>
                        <span className="font-mono tabular-nums shrink-0 text-[11px] text-[#2DD4BF]">
                          {correctInRealm}/{realmQs.length}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {insightOptionIndex !== null && (
        <AnswerInsightModal
          question={question}
          initialOptionIndex={insightOptionIndex}
          revealVerdict={isSubmitted}
          onClose={() => setInsightOptionIndex(null)}
        />
      )}
    </div>
  );
};
