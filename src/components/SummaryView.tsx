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
import { SPACE_ASSETS } from '../data/spaceAssets';
import { AnswerRecord, Question, RealmId, TopicId } from '../types/game';
import { AnswerInsightModal } from './AnswerInsightModal';
import { RealmEmblem } from './RealmEmblems';
import { SpaceIcon, SpaceIconName } from './SpaceIcons';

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

function getMissionAssessment(accuracy: number, level: number): {
  title: string;
  note: string;
  grade: string;
  cosmicStatus: string;
  knowledgeLevel: string;
  icon: SpaceIconName;
} {
  if (accuracy >= 90) {
    return {
      title: `Экспедиция на орбите ${level} завершена с триумфом`,
      note: 'Все ключевые расчёты выполнены точно. Экипаж готов к следующему межзвёздному переходу.',
      grade: '5 / Отлично',
      cosmicStatus: 'Капитан Звёздного Флота',
      knowledgeLevel: level >= 9 ? 'Экспертный (Senior+)' : 'Уверенное владение',
      icon: 'sun',
    };
  }
  if (accuracy >= 75) {
    return {
      title: `Миссия орбиты ${level} успешно выполнена`,
      note: 'Отличная навигация в мире данных. Изучите единичные ошибки ниже, чтобы достичь идеала.',
      grade: '4 / Хорошо',
      cosmicStatus: 'Командор Орбиты',
      knowledgeLevel: level >= 7 ? 'Продвинутый (Middle+)' : 'Устойчивая база',
      icon: 'astronaut',
    };
  }
  if (accuracy >= 55) {
    return {
      title: `Полёт по орбите ${level} завершён`,
      note: 'Хороший старт. Разберите сложные вопросы кнопкой «Не понял» и повторите попытку.',
      grade: '3 / Базовый уровень',
      cosmicStatus: 'Штурман Туманности',
      knowledgeLevel: 'Формирующийся уровень',
      icon: 'satellite',
    };
  }
  return {
    title: `Орбита ${level} требует повторного захода`,
    note: 'Не беда — каждая великая экспедиция начинается с разведки. Откройте разбор ответов ниже.',
    grade: 'Требуется повторение',
    cosmicStatus: 'Стажёр Космостанции',
    knowledgeLevel: 'Начальный этап',
    icon: 'rover',
  };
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
  const assessment = getMissionAssessment(accuracy, level);
  const topicIds = Array.from(new Set(questions.map((q) => q.topicId))) as TopicId[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Expedition Completion Report Banner with Real Ringed Planet Image */}
      <section className="relative overflow-hidden rounded-3xl border border-[#38BDF8]/30 bg-[#060D1E] shadow-2xl">
        <img
          src={SPACE_ASSETS.ringedPlanet}
          alt="Планета с кольцами в лучах далёкой звезды"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          referrerPolicy="no-referrer"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#040812]/94 via-[#061026]/86 to-[#040812]/55"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-[#7DD3FC]">
                <SpaceIcon name="station" size={18} />
                <span>
                  Отчёт об экспедиции · Уровень {level} ({levelInfo?.difficultyLabel}) ·{' '}
                  {formatDuration(durationSeconds)}
                </span>
              </div>
              <h1 className="mt-3 font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-4xl text-balance">
                {assessment.title}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">{assessment.note}</p>
            </div>

            <div className="flex flex-col items-start sm:items-center rounded-2xl border border-[#F59E0B]/40 bg-[#060F21]/85 px-5 py-4 backdrop-blur-sm shrink-0">
              <SpaceIcon name={assessment.icon} size={46} />
              <div className="mt-2 text-xs text-[#94A3B8]">Космический статус</div>
              <div className="mt-0.5 font-display text-sm font-bold text-[#FBBF24] text-center">
                {assessment.cosmicStatus}
              </div>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="mt-8 grid grid-cols-2 gap-5 border-t border-[#1E3A5F]/80 pt-6 sm:grid-cols-4">
            <div>
              <div className="text-xs text-[#94A3B8]">Итоговый счёт</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#FBBF24] tabular-nums">
                {score.toLocaleString('ru-RU')}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#94A3B8]">Правильных ответов</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#2DD4BF] tabular-nums">
                {correctCount} / {questions.length} ({accuracy}%)
              </div>
            </div>
            <div>
              <div className="text-xs text-[#94A3B8]">Оценка прохождения</div>
              <div className="mt-1 text-lg font-bold text-[#38BDF8]">{assessment.grade}</div>
            </div>
            <div>
              <div className="text-xs text-[#94A3B8]">Уровень знаний</div>
              <div className="mt-1 text-sm sm:text-base font-bold text-[#F8FAFC]">
                {assessment.knowledgeLevel}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {onNextLevel && level < 12 && (
              <button
                type="button"
                onClick={onNextLevel}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-extrabold text-[#040812] transition-colors hover:bg-[#FBBF24]"
              >
                <SpaceIcon name="rocket" size={18} />
                <span>Уровень {level + 1}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 rounded-xl border border-[#38BDF8]/50 bg-[#08152E]/85 px-5 py-2.5 text-sm font-semibold text-[#E0F2FE] transition-colors hover:bg-[#0E244D]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Пройти снова</span>
            </button>
            <button
              type="button"
              onClick={onReturnToMenu}
              className="inline-flex items-center gap-2 rounded-xl border border-[#1E3A5F] bg-[#071124]/90 px-5 py-2.5 text-sm font-semibold text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F8FAFC]"
            >
              <Home className="h-4 w-4" />
              <span>В меню</span>
            </button>
            <span className="ml-auto text-xs text-[#94A3B8] tabular-nums">
              Серия: {maxStreak} · Пропущено: {skippedCount}
            </span>
          </div>
        </div>
      </section>

      {newlyMasteredRealms.length > 0 && (
        <section className="mt-8 rounded-3xl border border-[#14B8A6]/45 bg-[#082528]/80 p-6">
          <div className="flex items-center gap-2.5">
            <SpaceIcon name="star" size={26} />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#2DD4BF]">
                Открытые миры ({newlyMasteredRealms.length})
              </h2>
              <p className="text-xs text-[#99F6E4]">
                Вы безошибочно выполнили все задания этих народов в текущей миссии:
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {REALMS.filter((r) => newlyMasteredRealms.includes(r.id)).map((r) => (
              <div
                key={r.id}
                className="flex flex-col items-center rounded-2xl border border-[#14B8A6]/35 bg-[#05151A] p-3 text-center"
              >
                <RealmEmblem realmId={r.id} color={r.accentHex} size={36} />
                <div className="mt-2 font-display text-xs font-bold text-[#F8FAFC]">{r.name}</div>
                <div className="text-[11px] text-[#94A3B8]">{r.symbolName}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8 rounded-3xl space-panel p-6">
        <div className="flex items-center gap-2.5">
          <SpaceIcon name="telescope" size={24} />
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Результаты по темам</h2>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1E3A5F] text-xs font-semibold text-[#94A3B8]">
                <th className="py-2.5 pr-4">Направление</th>
                <th className="py-2.5 px-4 text-right">Вопросов</th>
                <th className="py-2.5 px-4 text-right">Верно</th>
                <th className="py-2.5 pl-4 text-right">Точность</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#172C49]">
              {topicIds.map((topicId) => {
                const tQuestions = questions.filter((q) => q.topicId === topicId);
                const tCorrect = tQuestions.filter(
                  (q) => answers.find((a) => a.questionId === q.id)?.isCorrect
                ).length;
                const tAcc = Math.round((tCorrect / tQuestions.length) * 100);
                return (
                  <tr key={topicId}>
                    <td className="py-3 pr-4 font-medium text-[#F8FAFC]">
                      {TOPIC_LABELS[topicId]}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#CBD5E1]">
                      {tQuestions.length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F8FAFC]">
                      {tCorrect}
                    </td>
                    <td className="py-3 pl-4 text-right font-mono font-bold tabular-nums text-[#2DD4BF]">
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
        <div className="flex items-center gap-2.5">
          <SpaceIcon name="dish" size={24} />
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Разбор всех миссий</h2>
        </div>
        <div className="mt-4 space-y-4">
          {questions.map((q, idx) => {
            const ans = answers.find((a) => a.questionId === q.id);
            const realm = REALM_MAP[q.realmId];
            const isCorrect = ans?.isCorrect ?? false;
            const isSkipped = ans?.selectedIndex === null;

            return (
              <div key={q.id} className="rounded-2xl space-panel p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[#94A3B8]">
                    <span className="font-mono font-bold text-[#38BDF8] tabular-nums">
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
                    <span className="inline-flex items-center gap-1 font-semibold text-[#2DD4BF]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Верно</span>
                    </span>
                  ) : isSkipped ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#FBBF24]">
                      <SkipForward className="h-3.5 w-3.5" />
                      <span>Пропущено</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#FB923C]">
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Ошибка</span>
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-base font-bold text-[#F8FAFC]">{q.prompt}</h3>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isRight = optIdx === q.correctIndex;
                    const isChosen = ans?.selectedIndex === optIdx;
                    let cls =
                      'border-[#1E3A5F] bg-[#060E1F] text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#F8FAFC]';
                    if (isRight) {
                      cls = 'border-[#14B8A6]/60 bg-[#0A292C] text-[#CCFBF1]';
                    } else if (isChosen && !isRight) {
                      cls = 'border-[#FB923C]/60 bg-[#311810] text-[#FFEDD5]';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setModalTarget({ question: q, optionIndex: optIdx })}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${cls}`}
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

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E3A5F]/60 pt-3">
                  <p className="flex-1 text-xs sm:text-sm leading-relaxed text-[#CBD5E1]">
                    {q.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalTarget({ question: q, optionIndex: q.correctIndex })}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3.5 py-1.5 text-xs font-bold text-[#040812] whitespace-nowrap transition-colors hover:bg-[#FBBF24]"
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
