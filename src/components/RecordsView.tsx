import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { LEVELS_META } from '../data/levelsMeta';
import { QUESTIONS } from '../data/questions';
import { REALMS } from '../data/realms';
import { SavedProgress } from '../types/game';
import { RealmEmblem } from './RealmEmblems';

interface RecordsViewProps {
  progress: SavedProgress;
  onResetProgress: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const RecordsView: React.FC<RecordsViewProps> = ({ progress, onResetProgress }) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#6B7280]">Личная статистика</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#171A1F] sm:text-4xl">
            Достижения и история попыток
          </h1>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#DCD7CC] bg-white px-3.5 py-2 text-xs font-semibold text-[#525866] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Сбросить прогресс</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-[#E6C7C7] bg-[#FDF6F6] px-3 py-2 text-xs">
            <span className="font-medium text-[#7F1D1D]">Очистить все рекорды?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="rounded bg-[#B91C1C] px-2.5 py-1 font-semibold text-white hover:bg-[#991B1B]"
            >
              Да, сбросить
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded border border-[#DCD7CC] bg-white px-2.5 py-1 font-semibold text-[#434954]"
            >
              Отмена
            </button>
          </div>
        )}
      </div>

      {/* Summary KPI Row */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#DFDBD0] bg-white p-5">
          <div className="text-xs font-medium text-[#6B7280]">Лучший счёт</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#0F5C4D] tabular-nums">
            {progress.bestScore.toLocaleString('ru-RU')}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFDBD0] bg-white p-5">
          <div className="text-xs font-medium text-[#6B7280]">Всего ответов</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
            {progress.totalAnswered}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFDBD0] bg-white p-5">
          <div className="text-xs font-medium text-[#6B7280]">Средняя точность</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
            {progress.totalAnswered > 0 ? `${overallAccuracy}%` : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFDBD0] bg-white p-5">
          <div className="text-xs font-medium text-[#6B7280]">Изучено вопросов</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
            {progress.solvedQuestionIds.length} / {QUESTIONS.length}
          </div>
        </div>
      </div>

      {/* 12 Levels Progress Table */}
      <section className="mt-8 rounded-2xl border border-[#DFDBD0] bg-white p-6 shadow-sm">
        <h2 className="font-display text-2xl font-bold text-[#171A1F]">
          Прогресс по 12 уровням сложности
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS_META.map((lvl) => {
            const rec = progress.levelRecords?.[lvl.id];
            const passed = rec && rec.bestAccuracy >= 70;
            return (
              <div
                key={lvl.id}
                className={`rounded-xl border p-4 ${
                  passed
                    ? 'border-[#C6DED6] bg-[#F2F8F6]'
                    : 'border-[#ECE9E1] bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#171A1F] tabular-nums">
                    Уровень {lvl.id}
                  </span>
                  <span className="text-[#6B7280]">{lvl.difficultyLabel}</span>
                </div>
                <div className="mt-1 font-display text-base font-bold text-[#171A1F]">
                  {lvl.title}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#525866]">
                    {rec ? `Рекорд: ${rec.bestScore.toLocaleString('ru-RU')}` : 'Не пройден'}
                  </span>
                  {rec && (
                    <span className={passed ? 'font-semibold text-[#0F5C4D]' : 'text-[#525866]'}>
                      {rec.bestAccuracy}%
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mastered Realms Showcase */}
      <section className="mt-8 rounded-2xl border border-[#DFDBD0] bg-white p-6 shadow-sm">
        <h2 className="font-display text-2xl font-bold text-[#171A1F]">
          Коллекция оберегов ({progress.masteredRealms.length} / {REALMS.length})
        </h2>
        <p className="mt-1 text-xs text-[#6B7280]">
          Оберег земли открывается, когда вы безошибочно отвечаете на все вопросы этого народа в
          одной сессии.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {REALMS.map((realm) => {
            const unlocked = progress.masteredRealms.includes(realm.id);
            return (
              <div
                key={realm.id}
                className={`flex flex-col items-center rounded-xl border p-4 text-center transition-opacity ${
                  unlocked
                    ? 'border-[#C6DED6] bg-[#F2F8F6]'
                    : 'border-[#ECE9E1] bg-[#FAF9F6] opacity-45'
                }`}
              >
                <RealmEmblem
                  realmId={realm.id}
                  color={unlocked ? realm.accentHex : '#8C919B'}
                  size={38}
                />
                <div className="mt-2.5 font-display text-base font-bold text-[#171A1F]">
                  {realm.name}
                </div>
                <div className="mt-0.5 text-[11px] text-[#525866]">
                  {unlocked ? realm.symbolName : 'Не открыт'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Run History Table */}
      <section className="mt-8 rounded-2xl border border-[#DFDBD0] bg-white p-6 shadow-sm">
        <h2 className="font-display text-2xl font-bold text-[#171A1F]">Последние игры</h2>
        {progress.recentRuns.length === 0 ? (
          <p className="mt-4 text-sm text-[#6B7280]">
            Пока нет завершённых игр. Пройдите первый тест, чтобы увидеть историю результатов.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E3DFD6] text-xs font-medium text-[#6B7280]">
                  <th className="py-2.5 pr-4">Дата</th>
                  <th className="py-2.5 px-4">Режим</th>
                  <th className="py-2.5 px-4 text-right">Верно</th>
                  <th className="py-2.5 px-4 text-right">Серия</th>
                  <th className="py-2.5 pl-4 text-right">Счёт</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE6]">
                {progress.recentRuns.map((run) => {
                  const pct = Math.round((run.correctCount / run.totalQuestions) * 100);
                  return (
                    <tr key={run.id}>
                      <td className="py-3 pr-4 text-xs text-[#525866] whitespace-nowrap">
                        {formatDate(run.dateIso)}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#171A1F]">{run.modeLabel}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#434954]">
                        {run.correctCount}/{run.totalQuestions} ({pct}%)
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#525866]">
                        {run.maxStreak}
                      </td>
                      <td className="py-3 pl-4 text-right font-mono font-semibold tabular-nums text-[#0F5C4D]">
                        {run.score.toLocaleString('ru-RU')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
