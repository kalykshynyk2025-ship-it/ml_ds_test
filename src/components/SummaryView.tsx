import React from 'react';
import { ArrowRight, CheckCircle2, Home, RotateCcw, SkipForward, XCircle } from 'lucide-react';
import { LEVEL_META_MAP } from '../data/levelsMeta';
import { REALM_MAP, REALMS, TOPIC_LABELS } from '../data/realms';
import { AnswerRecord, Question, RealmId, TopicId } from '../types/game';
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
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const skippedCount = answers.filter((a) => a.selectedIndex === null).length;
  const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const levelInfo = LEVEL_META_MAP[level];

  let verdictTitle = 'Путь исследователя продолжается';
  let verdictNote =
    'Изучите разбор ошибок ниже и закрепите сложные темы, прежде чем переходить на следующую ступень.';
  if (accuracy >= 85) {
    verdictTitle = `Уровень ${level} покорён блестяще`;
    verdictNote =
      'Вы уверенно владеете материалом этого уровня и готовы к более сложному испытанию.';
  } else if (accuracy >= 65) {
    verdictTitle = `Уровень ${level} пройден достойно`;
    verdictNote =
      'Хорошая база знаний. Разберите оставшиеся ошибки ниже, чтобы достичь максимального результата.';
  }

  const topicIds = Array.from(new Set(questions.map((q) => q.topicId))) as TopicId[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="rounded-2xl border border-[#DFDBD0] bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#6B7280]">
              Уровень {level} ({levelInfo?.difficultyLabel}) · {formatDuration(durationSeconds)}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#171A1F] sm:text-4xl text-balance">
              {verdictTitle}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#525866]">{verdictNote}</p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {onNextLevel && level < 12 && (
              <button
                type="button"
                onClick={onNextLevel}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F5C4D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B463B]"
              >
                <span>Уровень {level + 1}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8D3C8] bg-white px-5 py-2.5 text-sm font-semibold text-[#171A1F] transition-colors hover:bg-[#F5F3EE]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Играть снова</span>
            </button>
            <button
              type="button"
              onClick={onReturnToMenu}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-5 py-2.5 text-sm font-semibold text-[#171A1F] transition-colors hover:bg-[#EFECE4]"
            >
              <Home className="h-4 w-4" />
              <span>В меню</span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#E3DFD6] pt-6 sm:grid-cols-4">
          <div>
            <div className="text-xs font-medium text-[#6B7280]">Итоговый счёт</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#0F5C4D] tabular-nums">
              {score.toLocaleString('ru-RU')}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#6B7280]">Верных ответов</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
              {correctCount} / {questions.length} ({accuracy}%)
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#6B7280]">Лучшая серия</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
              {maxStreak}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#6B7280]">Пропущено</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
              {skippedCount}
            </div>
          </div>
        </div>
      </section>

      {newlyMasteredRealms.length > 0 && (
        <section className="mt-8 rounded-2xl border border-[#C6DED6] bg-[#F2F8F6] p-6">
          <h2 className="font-display text-2xl font-bold text-[#123D34]">
            Покорённые земли ({newlyMasteredRealms.length})
          </h2>
          <p className="mt-1 text-xs text-[#2B5D51]">
            Вы безошибочно ответили на все вопросы этих народов в текущей сессии:
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {REALMS.filter((r) => newlyMasteredRealms.includes(r.id)).map((r) => (
              <div
                key={r.id}
                className="flex flex-col items-center rounded-xl border border-[#CBE0D9] bg-white p-3 text-center"
              >
                <RealmEmblem realmId={r.id} color={r.accentHex} size={36} />
                <div className="mt-2 font-display text-base font-bold text-[#171A1F]">
                  {r.name}
                </div>
                <div className="text-[11px] text-[#525866]">{r.symbolName}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8 rounded-2xl border border-[#DFDBD0] bg-white p-6 shadow-sm">
        <h2 className="font-display text-2xl font-bold text-[#171A1F]">Результаты по темам</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E3DFD6] text-xs font-medium text-[#6B7280]">
                <th className="py-2.5 pr-4">Направление</th>
                <th className="py-2.5 px-4 text-right">Вопросов</th>
                <th className="py-2.5 px-4 text-right">Верно</th>
                <th className="py-2.5 pl-4 text-right">Точность</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6]">
              {topicIds.map((topicId) => {
                const tQuestions = questions.filter((q) => q.topicId === topicId);
                const tCorrect = tQuestions.filter(
                  (q) => answers.find((a) => a.questionId === q.id)?.isCorrect
                ).length;
                const tAcc = Math.round((tCorrect / tQuestions.length) * 100);
                return (
                  <tr key={topicId}>
                    <td className="py-3 pr-4 font-medium text-[#171A1F]">
                      {TOPIC_LABELS[topicId]}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#525866]">
                      {tQuestions.length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#171A1F]">
                      {tCorrect}
                    </td>
                    <td className="py-3 pl-4 text-right font-mono font-semibold tabular-nums text-[#0F5C4D]">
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
        <h2 className="font-display text-2xl font-bold text-[#171A1F]">Разбор всех вопросов</h2>
        <div className="mt-4 space-y-4">
          {questions.map((q, idx) => {
            const ans = answers.find((a) => a.questionId === q.id);
            const realm = REALM_MAP[q.realmId];
            const isCorrect = ans?.isCorrect ?? false;
            const isSkipped = ans?.selectedIndex === null;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#DFDBD0] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[#525866]">
                    <span className="font-mono font-semibold text-[#171A1F] tabular-nums">
                      #{idx + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{realm.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topicName}</span>
                  </div>

                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F5C4D]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Верно</span>
                    </span>
                  ) : isSkipped ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#6B7280]">
                      <SkipForward className="h-3.5 w-3.5" />
                      <span>Пропущено</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Ошибка</span>
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-base font-semibold text-[#171A1F]">{q.prompt}</h3>

                <div className="mt-3 space-y-1 text-xs sm:text-sm">
                  {!isCorrect && ans && ans.selectedIndex !== null && (
                    <p className="text-[#B91C1C]">
                      Ваш ответ: {q.options[ans.selectedIndex]}
                    </p>
                  )}
                  <p className="font-medium text-[#0F5C4D]">
                    Правильный ответ: {q.options[q.correctIndex]}
                  </p>
                </div>

                <p className="mt-3 border-t border-[#F0EDE6] pt-3 text-xs sm:text-sm leading-relaxed text-[#525866]">
                  {q.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
