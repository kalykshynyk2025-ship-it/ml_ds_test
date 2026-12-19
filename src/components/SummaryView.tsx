import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Home,
  RotateCcw,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { LEVEL_META_MAP } from '../data/levelsMeta';
import { REALM_MAP, REALMS, TOPIC_LABELS } from '../data/realms';
import { AnswerRecord, Question, RealmId, TopicId } from '../types/game';
import { AnswerInsightModal } from './AnswerInsightModal';
import { RealmEmblem } from './RealmEmblems';

interface SummaryViewProps {
  questions: Question[];
  level: number;
  answers: AnswerRecord[];
  score: number;
  maxStreak: number;
  durationSeconds: number;
  newlyMasteredRealms: RealmId[];
  onPlayAgain: () => void;
  onNextLevel?: () => void;
  onReturnToMenu: () => void;
}

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г'];

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins} мин ${String(secs).padStart(2, '0')} сек`;
}

export const SummaryView: React.FC<SummaryViewProps> = ({
  questions,
  level,
  answers,
  score,
  maxStreak,
  durationSeconds,
  newlyMasteredRealms,
  onPlayAgain,
  onNextLevel,
  onReturnToMenu,
}) => {
  const [modalTarget, setModalTarget] = useState<{
    question: Question;
    optionIndex: number;
  } | null>(null);

  const correctCount = answers.filter((a) => a.isCorrect).length;
  const skippedCount = answers.filter((a) => a.selectedIndex === null).length;
  const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const levelInfo = LEVEL_META_MAP[level];

  let verdictTitle = 'Путь исследователя продолжается';
  let verdictNote =
    'Изучите разбор ошибок ниже — нажмите на любой вариант или кнопку «Не понял», чтобы получить простое объяснение, примеры из бизнеса, театра и культуры.';
  if (accuracy >= 85) {
    verdictTitle = `Уровень ${level} покорён блестяще`;
    verdictNote =
      'Вы уверенно владеете материалом этого уровня и готовы к следующему космическому испытанию.';
  } else if (accuracy >= 65) {
    verdictTitle = `Уровень ${level} пройден достойно`;
    verdictNote =
      'Хорошая база знаний. Разберите оставшиеся ошибки ниже, чтобы достичь максимального результата.';
  }

  const topicIds = Array.from(new Set(questions.map((q) => q.topicId))) as TopicId[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="strict-frame glow-lime">
        <div className="strict-frame-inner bg-[#0E0826]/95 p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#00F5FF]">
                Уровень {level} ({levelInfo?.difficultyLabel}) · {formatDuration(durationSeconds)}
              </p>
              <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F4F7FF] sm:text-4xl text-balance">
                {verdictTitle}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#C9D0EE]">
                {verdictNote}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              {onNextLevel && level < 12 && (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="inline-flex items-center gap-2 shape-btn-arc bg-[#B6FF00] px-5 py-2.5 text-sm font-extrabold text-[#060312] transition-colors hover:bg-[#00F5FF] glow-lime"
                >
                  <span>Уровень {level + 1}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onPlayAgain}
                className="inline-flex items-center gap-2 shape-btn-organic border border-[#00F5FF]/55 bg-[#150C38] px-5 py-2.5 text-sm font-bold text-[#00F5FF] transition-colors hover:bg-[#00F5FF]/15"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Играть снова</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="inline-flex items-center gap-2 shape-btn-strict border border-[#3B2A75] bg-[#140B33] px-5 py-2.5 text-sm font-bold text-[#F4F7FF] transition-colors hover:border-[#FF2A9D]"
              >
                <Home className="h-4 w-4" />
                <span>В меню</span>
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#2E2060] pt-6 sm:grid-cols-4">
            <div>
              <div className="text-xs font-medium text-[#A9B2D8]">Итоговый счёт</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#B6FF00] tabular-nums">
                {score.toLocaleString('ru-RU')}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#A9B2D8]">Верных ответов</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#00F5FF] tabular-nums">
                {correctCount} / {questions.length} ({accuracy}%)
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#A9B2D8]">Лучшая серия</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#FF2A9D] tabular-nums">
                {maxStreak}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#A9B2D8]">Пропущено</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#FFE600] tabular-nums">
                {skippedCount}
              </div>
            </div>
          </div>
        </div>
      </section>

      {newlyMasteredRealms.length > 0 && (
        <section className="mt-8 shape-cosmic-soft border border-[#B6FF00]/45 bg-[#B6FF00]/[0.07] p-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#B6FF00]">
            Покорённые земли ({newlyMasteredRealms.length})
          </h2>
          <p className="mt-1 text-xs text-[#E4FFB0]">
            Вы безошибочно ответили на все вопросы этих народов в текущей сессии:
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {REALMS.filter((r) => newlyMasteredRealms.includes(r.id)).map((r, idx) => (
              <div
                key={r.id}
                className={`flex flex-col items-center ${
                  idx % 2 === 0 ? 'shape-panel-wave' : 'shape-cosmic-soft'
                } border border-[#3B2A75] bg-[#120A2D] p-3 text-center`}
              >
                <RealmEmblem realmId={r.id} color={r.accentHex} size={36} />
                <div className="mt-2 font-display text-xs sm:text-sm font-bold text-[#F4F7FF]">
                  {r.name}
                </div>
                <div className="text-[11px] text-[#A9B2D8]">{r.symbolName}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8 shape-panel-wave border border-[#3B2A75] cosmic-glass p-6 glow-card">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
          Результаты по темам
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#2E2060] text-xs font-semibold text-[#A9B2D8]">
                <th className="py-2.5 pr-4">Направление</th>
                <th className="py-2.5 px-4 text-right">Вопросов</th>
                <th className="py-2.5 px-4 text-right">Верно</th>
                <th className="py-2.5 pl-4 text-right">Точность</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24184E]">
              {topicIds.map((topicId) => {
                const tQuestions = questions.filter((q) => q.topicId === topicId);
                const tCorrect = tQuestions.filter(
                  (q) => answers.find((a) => a.questionId === q.id)?.isCorrect
                ).length;
                const tAcc = Math.round((tCorrect / tQuestions.length) * 100);
                return (
                  <tr key={topicId}>
                    <td className="py-3 pr-4 font-semibold text-[#F4F7FF]">
                      {TOPIC_LABELS[topicId]}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#C2C9E6]">
                      {tQuestions.length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F4F7FF]">
                      {tCorrect}
                    </td>
                    <td className="py-3 pl-4 text-right font-mono font-bold tabular-nums text-[#B6FF00]">
                      {tAcc}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
          Разбор всех вопросов
        </h2>
        <div className="mt-4 space-y-4">
          {questions.map((q, idx) => {
            const ans = answers.find((a) => a.questionId === q.id);
            const realm = REALM_MAP[q.realmId];
            const isCorrect = ans?.isCorrect ?? false;
            const isSkipped = ans?.selectedIndex === null;

            return (
              <div
                key={q.id}
                className={`${
                  idx % 2 === 0 ? 'shape-cosmic-soft' : 'shape-panel-wave'
                } border border-[#35256E] cosmic-glass p-5 sm:p-6 glow-card`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[#A9B2D8]">
                    <span className="font-mono font-bold text-[#00F5FF] tabular-nums">
                      #{idx + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span style={{ color: realm.accentHex }} className="font-semibold">
                      {realm.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topicName}</span>
                  </div>

                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 font-bold text-[#B6FF00]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Верно</span>
                    </span>
                  ) : isSkipped ? (
                    <span className="inline-flex items-center gap-1 font-bold text-[#FFE600]">
                      <SkipForward className="h-3.5 w-3.5" />
                      <span>Пропущено</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-[#FF2A9D]">
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Ошибка</span>
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-base font-bold text-[#F4F7FF]">{q.prompt}</h3>

                {/* All 4 options clickable for deep breakdown */}
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isRight = optIdx === q.correctIndex;
                    const isChosen = ans?.selectedIndex === optIdx;
                    let cls =
                      'border-[#2E2060] bg-[#0B0620] text-[#C2C9E6] hover:border-[#00F5FF] hover:text-[#F4F7FF]';
                    if (isRight) {
                      cls = 'border-[#B6FF00]/65 bg-[#B6FF00]/12 text-[#EAFFB0]';
                    } else if (isChosen && !isRight) {
                      cls = 'border-[#FF2A9D]/65 bg-[#FF2A9D]/12 text-[#FFC8E5]';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setModalTarget({ question: q, optionIndex: optIdx })}
                        className={`flex items-center justify-between gap-2 shape-btn-organic border px-3 py-2 text-left text-xs font-medium transition-colors ${cls}`}
                      >
                        <span className="min-w-0">
                          <span className="font-mono font-bold mr-1.5">
                            {OPTION_LETTERS[optIdx]}.
                          </span>
                          {opt}
                        </span>
                        <HelpCircle className="h-3.5 w-3.5 shrink-0 opacity-75" />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#2C1F5C] pt-3">
                  <p className="flex-1 text-xs sm:text-sm leading-relaxed text-[#C9D0EE]">
                    {q.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalTarget({ question: q, optionIndex: q.correctIndex })}
                    className="inline-flex items-center gap-1.5 shape-btn-arc bg-[#FFE600] px-3.5 py-1.5 text-xs font-extrabold text-[#060312] whitespace-nowrap transition-colors hover:bg-[#B6FF00]"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Не понял</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {modalTarget && (
        <AnswerInsightModal
          question={modalTarget.question}
          initialOptionIndex={modalTarget.optionIndex}
          revealVerdict={true}
          onClose={() => setModalTarget(null)}
        />
      )}
    </div>
  );
};
