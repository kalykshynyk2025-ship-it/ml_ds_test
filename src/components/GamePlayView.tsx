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
      {/* Compact Cosmic Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#00F5FF]/25 pb-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <div>
            <span className="text-[#A9B2D8]">Уровень </span>
            <span className="font-mono font-bold text-[#00F5FF] tabular-nums">{level}</span>
            {levelInfo && (
              <span className="hidden sm:inline text-xs text-[#9BA4CC]">
                {' '}
                · {levelInfo.difficultyLabel}
              </span>
            )}
          </div>
          <div>
            <span className="text-[#A9B2D8]">Вопрос </span>
            <span className="font-mono font-bold text-[#F4F7FF] tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
            </span>
          </div>
          <div>
            <span className="text-[#A9B2D8]">Счёт </span>
            <span className="font-mono font-bold text-[#B6FF00] tabular-nums">
              {score.toLocaleString('ru-RU')}
            </span>
          </div>
          <div>
            <span className="text-[#A9B2D8]">Серия </span>
            <span className="font-mono font-bold text-[#FF2A9D] tabular-nums">{streak}</span>
          </div>
          {timed && (
            <div>
              <span className="text-[#A9B2D8]">Время </span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  secondsLeft <= 120 ? 'text-[#FF2A9D]' : 'text-[#FFE600]'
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
            className="inline-flex items-center gap-1.5 shape-btn-organic border border-[#3B2A75] bg-[#120A2D] px-3 py-1.5 text-xs font-semibold text-[#C2C9E6] transition-colors hover:border-[#00F5FF] hover:text-[#00F5FF]"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Звук вкл.' : 'Без звука'}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 shape-btn-strict border border-[#3B2A75] bg-[#120A2D] px-3.5 py-1.5 text-xs font-semibold text-[#C2C9E6] transition-colors hover:border-[#B6FF00] hover:text-[#B6FF00]"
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

      {/* Toxic Plasma Progress Bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#19103B]">
        <div
          className="h-full bg-gradient-to-r from-[#00F5FF] via-[#B6FF00] to-[#FF2A9D] transition-all duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {gameState === 'PAUSED' ? (
        <div className="mt-8 shape-cosmic-soft border border-[#00F5FF]/40 cosmic-glass p-8 text-center glow-cyan">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7FF]">
            Экспедиция на паузе
          </h2>
          <p className="mt-2 text-sm text-[#C2C9E6]">
            {timed
              ? 'Таймер остановлен. Вы можете отдохнуть и вернуться к вопросу.'
              : 'Вы можете продолжить в любой момент.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onTogglePause}
              className="shape-btn-arc bg-[#B6FF00] px-6 py-3 text-sm font-extrabold text-[#060312] transition-colors hover:bg-[#00F5FF]"
            >
              Продолжить тест
            </button>
            <button
              type="button"
              onClick={onExitToMenu}
              className="shape-btn-strict border border-[#3B2A75] bg-[#140B33] px-6 py-3 text-sm font-bold text-[#F4F7FF] transition-colors hover:border-[#FF2A9D]"
            >
              Выйти в меню
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="shape-cosmic-soft border border-[#3B2A75] cosmic-glass p-5 sm:p-8 glow-card">
              {/* Realm & Topic Attribution */}
              <div className="flex items-center gap-4 border-b border-[#2C1F5C] pb-5">
                <div className="shrink-0 shape-cosmic-strict border border-[#3E2C7A] bg-[#150C38] p-2">
                  <RealmEmblem realmId={realm.id} color={realm.accentHex} size={42} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#A9B2D8]">
                    <span className="font-bold" style={{ color: realm.accentHex }}>
                      {realm.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{realm.guardian}</span>
                    <span aria-hidden="true">·</span>
                    <span>{question.topicName}</span>
                    {question.fromSourceTest && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#B6FF00]">Из базового теста</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#C2C9E6] leading-relaxed">{realm.loreSummary}</p>
                </div>
              </div>

              <h2 className="mt-6 text-lg font-bold leading-snug text-[#F4F7FF] sm:text-2xl text-balance">
                {question.prompt}
              </h2>

              {question.codeSnippet && (
                <pre className="mt-4 overflow-x-auto shape-cosmic-strict border border-[#00F5FF]/35 bg-[#060312] p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#B6FF00]">
                  <code>{question.codeSnippet}</code>
                </pre>
              )}

              <p className="mt-4 text-xs text-[#9BA4CC]">
                Нажмите «Не понял» на любом варианте, чтобы увидеть объяснение простыми словами,
                примеры из бизнеса, иммерсивного театра и культуры.
              </p>

              {/* Options with per-answer interactive "Не понял" & post-answer click inspection */}
              <div className="mt-3 space-y-3" role="radiogroup" aria-label="Варианты ответа">
                {question.options.map((opt, idx) => {
                  const isSelected = isSubmitted
                    ? existingAnswer?.selectedIndex === idx
                    : selectedOption === idx;
                  const isCorrectOption = idx === question.correctIndex;
                  const shapeClass = idx % 2 === 0 ? 'shape-option-even' : 'shape-option-odd';

                  let rowClasses =
                    'border-[#35256E] bg-[#120A2F]/90 hover:border-[#00F5FF] hover:bg-[#190E40] text-[#F4F7FF]';
                  let markerClasses = 'border-[#4D3A94] text-[#00F5FF] bg-[#0B0620]';

                  if (!isSubmitted && isSelected) {
                    rowClasses =
                      'border-[#B6FF00] bg-[#B6FF00]/12 text-[#F4F7FF] ring-1 ring-[#B6FF00] glow-lime';
                    markerClasses = 'border-[#B6FF00] bg-[#B6FF00] text-[#060312]';
                  } else if (isSubmitted) {
                    if (isCorrectOption) {
                      rowClasses =
                        'border-[#B6FF00] bg-[#B6FF00]/14 text-[#F3FFD6] hover:bg-[#B6FF00]/20';
                      markerClasses = 'border-[#B6FF00] bg-[#B6FF00] text-[#060312]';
                    } else if (isSelected && !isCorrectOption) {
                      rowClasses =
                        'border-[#FF2A9D] bg-[#FF2A9D]/14 text-[#FFD6EC] hover:bg-[#FF2A9D]/20';
                      markerClasses = 'border-[#FF2A9D] bg-[#FF2A9D] text-[#060312]';
                    } else {
                      rowClasses =
                        'border-[#2D205A] bg-[#0C0720]/80 text-[#B8C1E8] hover:border-[#00F5FF]/70 hover:text-[#F4F7FF]';
                    }
                  }

                  return (
                    <div
                      key={idx}
                      className={`flex min-h-[58px] w-full items-center justify-between gap-2 ${shapeClass} border px-3 py-2.5 sm:px-4 transition-all duration-150 ${rowClasses}`}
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
                        className="flex flex-1 items-center gap-3.5 text-left min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6FF00]"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center shape-btn-strict border font-mono text-xs font-extrabold ${markerClasses}`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-sm sm:text-[15px] font-semibold leading-snug">
                          {opt}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-2">
                        {isSubmitted && isCorrectOption && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#B6FF00]">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Верно</span>
                          </span>
                        )}
                        {isSubmitted && isSelected && !isCorrectOption && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#FF2A9D]">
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
                          className="inline-flex items-center gap-1 shape-btn-organic border border-[#00F5FF]/45 bg-[#08041A] px-2.5 py-1.5 text-[11px] font-bold text-[#00F5FF] whitespace-nowrap transition-colors hover:border-[#FFE600] hover:bg-[#FFE600] hover:text-[#060312] focus-visible:outline-2 focus-visible:outline-[#00F5FF]"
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
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFE600] hover:text-[#B6FF00] transition-colors"
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>Открыть подсказку хранителя (−25% к баллам за вопрос)</span>
                    </button>
                  ) : (
                    <div className="shape-panel-wave border border-[#FFE600]/45 bg-[#FFE600]/[0.08] px-4 py-3 text-xs sm:text-sm text-[#FFF6B8] leading-relaxed">
                      <span className="font-bold text-[#FFE600]">
                        Подсказка ({realm.guardian}):{' '}
                      </span>
                      {question.mythHint}
                    </div>
                  )}
                </div>
              )}

              {isSubmitted && existingAnswer && (
                <div
                  className={`mt-6 shape-panel-wave border p-4 sm:p-5 ${
                    existingAnswer.isCorrect
                      ? 'border-[#B6FF00]/55 bg-[#B6FF00]/[0.08]'
                      : 'border-[#FF2A9D]/55 bg-[#FF2A9D]/[0.08]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {existingAnswer.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[#B6FF00]" />
                          <span className="text-[#B6FF00]">Точный ответ</span>
                        </>
                      ) : existingAnswer.selectedIndex === null ? (
                        <>
                          <SkipForward className="h-4 w-4 text-[#FFE600]" />
                          <span className="text-[#FFE600]">Вопрос пропущен</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-[#FF2A9D]" />
                          <span className="text-[#FF2A9D]">Ответ неверный</span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-xs font-bold text-[#F4F7FF] tabular-nums">
                      +{existingAnswer.pointsEarned} баллов
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#E4EAFF]">
                    {question.explanation}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setInsightOptionIndex(question.correctIndex)}
                      className="inline-flex items-center gap-1.5 shape-btn-arc bg-[#FFE600] px-4 py-2 text-xs font-extrabold text-[#060312] transition-colors hover:bg-[#B6FF00]"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>Не понял — разобрать просто, для бизнеса и театра</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#2C1F5C] pt-5">
                {!isSubmitted ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onSubmitAnswer(null, hintRevealed)}
                      className="inline-flex items-center gap-1.5 shape-btn-strict border border-[#3B2A75] bg-[#140B33] px-4 py-2.5 text-sm font-semibold text-[#C2C9E6] transition-colors hover:border-[#FFE600] hover:text-[#FFE600]"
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
                      className="shape-btn-arc bg-[#B6FF00] px-7 py-2.5 text-sm font-extrabold text-[#060312] transition-all hover:bg-[#00F5FF] glow-lime disabled:cursor-not-allowed disabled:bg-[#2A204C] disabled:text-[#7E87AE] disabled:shadow-none"
                    >
                      Ответить
                    </button>
                  </>
                ) : (
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="hidden sm:inline text-xs text-[#A9B2D8]">
                      Enter — дальше · Клик по варианту — подробный разбор
                    </span>
                    <button
                      type="button"
                      onClick={onNextQuestion}
                      className="ml-auto inline-flex items-center gap-2 shape-btn-arc bg-[#00F5FF] px-6 py-2.5 text-sm font-extrabold text-[#060312] transition-colors hover:bg-[#B6FF00] glow-cyan"
                    >
                      <span>{isLast ? 'Завершить тест' : 'Следующий вопрос'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="shape-panel-wave border border-[#3B2A75] cosmic-glass p-5 glow-card">
              <h3 className="font-display text-base font-bold text-[#F4F7FF]">
                Маршрут по землям
              </h3>
              <p className="mt-1 text-xs text-[#A9B2D8]">
                Уровень {level} · {questions.length} вопросов
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {questions.map((q, i) => {
                  const ans = answers.find((a) => a.questionId === q.id);
                  const isCurrent = i === currentIndex;
                  let cellStyle = 'border-[#33236B] bg-[#0B0620] text-[#9BA4CC]';
                  if (ans) {
                    if (ans.isCorrect) {
                      cellStyle = 'border-[#B6FF00] bg-[#B6FF00] text-[#060312]';
                    } else if (ans.selectedIndex === null) {
                      cellStyle = 'border-[#FFE600] bg-[#FFE600]/25 text-[#FFE600]';
                    } else {
                      cellStyle = 'border-[#FF2A9D] bg-[#FF2A9D] text-[#060312]';
                    }
                  } else if (isCurrent) {
                    cellStyle =
                      'border-[#00F5FF] bg-[#00F5FF]/20 text-[#00F5FF] ring-2 ring-[#00F5FF]/35';
                  }

                  return (
                    <div
                      key={q.id}
                      title={`${REALM_MAP[q.realmId].name} · ${q.topicName}`}
                      className={`flex h-9 items-center justify-center shape-btn-strict border font-mono text-xs font-extrabold tabular-nums ${cellStyle}`}
                    >
                      {i + 1}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-[#2C1F5C] pt-4">
                <div className="text-xs font-bold text-[#00F5FF] mb-3">Народы в этом круге</div>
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
                        className={`flex items-center justify-between shape-btn-organic px-2.5 py-2 text-xs ${
                          isActiveRealm
                            ? 'bg-[#1D1342] font-bold text-[#F4F7FF] border border-[#00F5FF]/40'
                            : 'text-[#B8C1E8]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <RealmEmblem
                            realmId={r.id}
                            color={r.accentHex}
                            size={22}
                            className="shrink-0"
                          />
                          <span className="truncate">{r.name}</span>
                        </div>
                        <span className="font-mono tabular-nums shrink-0 text-[11px] text-[#B6FF00]">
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
