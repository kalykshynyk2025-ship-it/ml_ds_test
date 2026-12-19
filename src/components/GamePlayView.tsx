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

  useEffect(() => {
    setSelectedOption(null);
    setHintRevealed(false);
  }, [question.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') return;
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
    isSubmitted,
    selectedOption,
    hintRevealed,
    question.options.length,
    onSubmitAnswer,
    onNextQuestion,
  ]);

  const progressPercent = Math.round(((currentIndex + (isSubmitted ? 1 : 0)) / questions.length) * 100);
  const isLast = currentIndex === questions.length - 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Compact Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3DFD6] pb-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <div>
            <span className="text-[#6B7280]">Уровень </span>
            <span className="font-mono font-semibold text-[#171A1F] tabular-nums">
              {level}
            </span>
            {levelInfo && (
              <span className="hidden sm:inline text-xs text-[#6B7280]">
                {' '}
                · {levelInfo.difficultyLabel}
              </span>
            )}
          </div>
          <div>
            <span className="text-[#6B7280]">Вопрос </span>
            <span className="font-mono font-semibold text-[#171A1F] tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
            </span>
          </div>
          <div>
            <span className="text-[#6B7280]">Счёт </span>
            <span className="font-mono font-semibold text-[#0F5C4D] tabular-nums">
              {score.toLocaleString('ru-RU')}
            </span>
          </div>
          <div>
            <span className="text-[#6B7280]">Серия </span>
            <span className="font-mono font-semibold text-[#171A1F] tabular-nums">{streak}</span>
          </div>
          {timed && (
            <div>
              <span className="text-[#6B7280]">Время </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  secondsLeft <= 120 ? 'text-[#B91C1C]' : 'text-[#171A1F]'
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD7CC] bg-white px-3 py-1.5 text-xs font-medium text-[#434954] transition-colors hover:bg-[#F1EFE9]"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Звук вкл.' : 'Без звука'}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD7CC] bg-white px-3 py-1.5 text-xs font-medium text-[#434954] transition-colors hover:bg-[#F1EFE9]"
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

      {/* Progress Bar */}
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E0D5]">
        <div
          className="h-full bg-[#0F5C4D] transition-all duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {gameState === 'PAUSED' ? (
        <div className="mt-8 rounded-2xl border border-[#DFDBD0] bg-white p-8 text-center shadow-sm">
          <h2 className="font-display text-3xl font-bold text-[#171A1F]">Экспедиция на паузе</h2>
          <p className="mt-2 text-sm text-[#525866]">
            {timed
              ? 'Таймер остановлен. Вы можете отдохнуть и вернуться к вопросу.'
              : 'Вы можете продолжить в любой момент.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onTogglePause}
              className="rounded-xl bg-[#0F5C4D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B463B]"
            >
              Продолжить тест
            </button>
            <button
              type="button"
              onClick={onExitToMenu}
              className="rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-6 py-3 text-sm font-semibold text-[#171A1F] transition-colors hover:bg-[#EFECE4]"
            >
              Выйти в меню
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-[#DFDBD0] bg-white p-6 sm:p-8 shadow-sm">
              {/* Realm & Topic Attribution */}
              <div className="flex items-center gap-4 border-b border-[#F0EDE6] pb-5">
                <div className="shrink-0 rounded-xl bg-[#F8F6F1] p-2 border border-[#EAE5DA]">
                  <RealmEmblem realmId={realm.id} color={realm.accentHex} size={42} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#525866]">
                    <span className="font-semibold text-[#171A1F]">{realm.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{realm.guardian}</span>
                    <span aria-hidden="true">·</span>
                    <span>{question.topicName}</span>
                    {question.fromSourceTest && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0F5C4D]">Из базового теста</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">{realm.loreSummary}</p>
                </div>
              </div>

              <h2 className="mt-6 text-xl font-semibold leading-snug text-[#171A1F] sm:text-2xl text-balance">
                {question.prompt}
              </h2>

              {question.codeSnippet && (
                <pre className="mt-4 overflow-x-auto rounded-xl bg-[#1C2026] p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#F1F3F5]">
                  <code>{question.codeSnippet}</code>
                </pre>
              )}

              <div className="mt-6 space-y-3" role="radiogroup" aria-label="Варианты ответа">
                {question.options.map((opt, idx) => {
                  const isSelected = isSubmitted
                    ? existingAnswer?.selectedIndex === idx
                    : selectedOption === idx;
                  const isCorrectOption = idx === question.correctIndex;

                  let buttonClasses =
                    'border-[#DFDBD0] bg-white hover:border-[#ABA496] hover:bg-[#FAF9F6] text-[#171A1F]';
                  let markerClasses = 'border-[#CBC5B9] text-[#525866] bg-[#FAF9F6]';

                  if (!isSubmitted && isSelected) {
                    buttonClasses = 'border-[#0F5C4D] bg-[#F2F8F6] text-[#171A1F] ring-1 ring-[#0F5C4D]';
                    markerClasses = 'border-[#0F5C4D] bg-[#0F5C4D] text-white';
                  } else if (isSubmitted) {
                    if (isCorrectOption) {
                      buttonClasses = 'border-[#0F5C4D] bg-[#EEF7F4] text-[#123D34]';
                      markerClasses = 'border-[#0F5C4D] bg-[#0F5C4D] text-white';
                    } else if (isSelected && !isCorrectOption) {
                      buttonClasses = 'border-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D]';
                      markerClasses = 'border-[#B91C1C] bg-[#B91C1C] text-white';
                    } else {
                      buttonClasses = 'border-[#ECE9E1] bg-[#FAF9F6] text-[#6B7280] opacity-75';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => setSelectedOption(idx)}
                      className={`flex min-h-[52px] w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] ${buttonClasses}`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${markerClasses}`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-sm sm:text-[15px] font-medium leading-snug">
                          {opt}
                        </span>
                      </div>

                      {isSubmitted && isCorrectOption && (
                        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0F5C4D]">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Верно</span>
                        </span>
                      )}
                      {isSubmitted && isSelected && !isCorrectOption && (
                        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#B91C1C]">
                          <XCircle className="h-4 w-4" />
                          <span>Ошибка</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {!isSubmitted && (
                <div className="mt-5">
                  {!hintRevealed ? (
                    <button
                      type="button"
                      onClick={() => setHintRevealed(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#854D0E] hover:text-[#6B3D0A] transition-colors"
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>Открыть подсказку хранителя (−25% к баллам за вопрос)</span>
                    </button>
                  ) : (
                    <div className="rounded-xl border border-[#E7DEC8] bg-[#FAF6EC] px-4 py-3 text-xs sm:text-sm text-[#574525] leading-relaxed">
                      <span className="font-semibold">Подсказка ({realm.guardian}): </span>
                      {question.mythHint}
                    </div>
                  )}
                </div>
              )}

              {isSubmitted && existingAnswer && (
                <div
                  className={`mt-6 rounded-xl border p-4 sm:p-5 ${
                    existingAnswer.isCorrect
                      ? 'border-[#B6DCD2] bg-[#F2F9F7]'
                      : 'border-[#E6C7C7] bg-[#FDF6F6]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {existingAnswer.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[#0F5C4D]" />
                          <span className="text-[#0F5C4D]">Точный ответ</span>
                        </>
                      ) : existingAnswer.selectedIndex === null ? (
                        <>
                          <SkipForward className="h-4 w-4 text-[#6B7280]" />
                          <span className="text-[#434954]">Вопрос пропущен</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-[#B91C1C]" />
                          <span className="text-[#B91C1C]">Ответ неверный</span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#434954] tabular-nums">
                      +{existingAnswer.pointsEarned} баллов
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#2D323B]">
                    {question.explanation}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EDE6] pt-5">
                {!isSubmitted ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onSubmitAnswer(null, hintRevealed)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD7CC] bg-white px-4 py-2.5 text-sm font-medium text-[#525866] transition-colors hover:bg-[#F5F3EE] hover:text-[#171A1F]"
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
                      className="rounded-xl bg-[#0F5C4D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B463B] disabled:cursor-not-allowed disabled:bg-[#C6D1CE] disabled:text-[#F8FAF9]"
                    >
                      Ответить
                    </button>
                  </>
                ) : (
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="hidden sm:inline text-xs text-[#6B7280]">
                      Нажмите Enter для перехода дальше
                    </span>
                    <button
                      type="button"
                      onClick={onNextQuestion}
                      className="ml-auto inline-flex items-center gap-2 rounded-xl bg-[#171A1F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2C313A]"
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
            <div className="rounded-2xl border border-[#DFDBD0] bg-white p-5 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[#171A1F]">
                Маршрут по землям
              </h3>
              <p className="mt-1 text-xs text-[#6B7280]">
                Уровень {level} · {questions.length} вопросов
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {questions.map((q, i) => {
                  const ans = answers.find((a) => a.questionId === q.id);
                  const isCurrent = i === currentIndex;
                  let cellStyle = 'border-[#E3DFD6] bg-[#FAF9F6] text-[#6B7280]';
                  if (ans) {
                    if (ans.isCorrect) {
                      cellStyle = 'border-[#0F5C4D] bg-[#0F5C4D] text-white';
                    } else if (ans.selectedIndex === null) {
                      cellStyle = 'border-[#C9C1B2] bg-[#EAE5DA] text-[#525866]';
                    } else {
                      cellStyle = 'border-[#B91C1C] bg-[#B91C1C] text-white';
                    }
                  } else if (isCurrent) {
                    cellStyle = 'border-[#171A1F] bg-white text-[#171A1F] ring-2 ring-[#171A1F]/15';
                  }

                  return (
                    <div
                      key={q.id}
                      title={`${REALM_MAP[q.realmId].name} · ${q.topicName}`}
                      className={`flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums ${cellStyle}`}
                    >
                      {i + 1}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-[#F0EDE6] pt-4">
                <div className="text-xs font-semibold text-[#525866] mb-3">
                  Народы в этом круге
                </div>
                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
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
                        className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs ${
                          isActiveRealm
                            ? 'bg-[#F4F1EA] font-semibold text-[#171A1F]'
                            : 'text-[#525866]'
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
                        <span className="font-mono tabular-nums shrink-0 text-[11px]">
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
    </div>
  );
};
