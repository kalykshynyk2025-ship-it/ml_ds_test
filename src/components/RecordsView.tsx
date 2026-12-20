import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { LEVELS_META } from '../data/levelsMeta';
import { QUESTIONS } from '../data/questions';
import { REALMS } from '../data/realms';
import { SavedProgress } from '../types/game';
import { RealmEmblem } from './RealmEmblems';
import { SpaceIcon } from './SpaceIcons';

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
          <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
            <SpaceIcon name="satellite" size={20} />
            <span>Бортовой журнал</span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-4xl">
            Достижения и история экспедиций
          </h1>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#1E3A5F] bg-[#081329] px-3.5 py-2 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Сбросить прогресс</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-[#FB923C]/50 bg-[#311810] px-3.5 py-2 text-xs">
            <span className="font-semibold text-[#FFEDD5]">Очистить все рекорды?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-[#FB923C] px-3 py-1 font-bold text-[#040812] hover:bg-[#FDBA74]"
            >
              Да, сбросить
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-[#1E3A5F] bg-[#0B1730] px-3 py-1 font-semibold text-[#F8FAFC]"
            >
              Отмена
            </button>
          </div>
        )}
      </div>

      {/* Summary KPI Row */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl space-panel p-5">
          <div className="text-xs text-[#94A3B8]">Лучший счёт</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#FBBF24] tabular-nums">
            {progress.bestScore.toLocaleString('ru-RU')}
          </div>
        </div>
        <div className="rounded-2xl space-panel p-5">
          <div className="text-xs text-[#94A3B8]">Всего ответов</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#38BDF8] tabular-nums">
            {progress.totalAnswered}
          </div>
        </div>
        <div className="rounded-2xl space-panel p-5">
          <div className="text-xs text-[#94A3B8]">Средняя точность</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#2DD4BF] tabular-nums">
            {progress.totalAnswered > 0 ? `${overallAccuracy}%` : '—'}
          </div>
        </div>
        <div className="rounded-2xl space-panel p-5">
          <div className="text-xs text-[#94A3B8]">Изучено заданий</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums">
            {progress.solvedQuestionIds.length} / {QUESTIONS.length}
          </div>
        </div>
      </div>

      {/* 12 Levels Progress Grid */}
      <section className="mt-8 rounded-3xl space-panel p-6">
        <div className="flex items-center gap-2.5">
          <SpaceIcon name="station" size={24} />
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
            Прогресс по {LEVELS_META.length} орбитам сложности
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS_META.map((lvl) => {
            const rec = progress.levelRecords?.[lvl.id];
            const passed = rec && rec.bestAccuracy >= 70;
            return (
              <div
                key={lvl.id}
                className={`rounded-2xl border p-4 ${
                  passed
                    ? 'border-[#14B8A6]/55 bg-[#0A292C]/65'
                    : 'border-[#1E3A5F] bg-[#060F21]/85'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#38BDF8] tabular-nums">
                    Уровень {lvl.id}
                  </span>
                  <span className="text-[#94A3B8]">{lvl.difficultyLabel}</span>
                </div>
                <div className="mt-1 font-display text-sm font-bold text-[#F8FAFC]">
                  {lvl.title}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#CBD5E1]">
                    {rec ? `Рекорд: ${rec.bestScore.toLocaleString('ru-RU')}` : 'Не пройден'}
                  </span>
                  {rec && (
                    <span className={passed ? 'font-bold text-[#2DD4BF]' : 'text-[#FBBF24]'}>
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
      <section className="mt-8 rounded-3xl space-panel p-6">
        <div className="flex items-center gap-2.5">
          <SpaceIcon name="star" size={24} />
          <div>
            <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
              Коллекция оберегов ({progress.masteredRealms.length} / {REALMS.length})
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Оберег земли открывается после безошибочного прохождения всех заданий народа в одной
              миссии.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {REALMS.map((realm) => {
            const unlocked = progress.masteredRealms.includes(realm.id);
            return (
              <div
                key={realm.id}
                style={{ borderColor: unlocked ? realm.accentHex : 'rgba(30, 58, 95, 0.8)' }}
                className={`flex flex-col items-center rounded-2xl border p-4 text-center transition-opacity ${
                  unlocked ? 'bg-[#08152E]' : 'bg-[#050C1B] opacity-45'
                }`}
              >
                <RealmEmblem
                  realmId={realm.id}
                  color={unlocked ? realm.accentHex : '#64748B'}
                  size={38}
                />
                <div className="mt-2.5 font-display text-xs font-bold text-[#F8FAFC]">
                  {realm.name}
                </div>
                <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                  {unlocked ? realm.symbolName : 'Не открыт'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Run History Table */}
      <section className="mt-8 rounded-3xl space-panel p-6">
        <div className="flex items-center gap-2.5">
          <SpaceIcon name="rocket" size={24} />
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Последние экспедиции</h2>
        </div>
        {progress.recentRuns.length === 0 ? (
          <p className="mt-4 text-sm text-[#94A3B8]">
            Пока нет завершённых полётов. Запустите первую экспедицию, чтобы увидеть журнал.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1E3A5F] text-xs font-semibold text-[#94A3B8]">
                  <th className="py-2.5 pr-4">Дата</th>
                  <th className="py-2.5 px-4">Миссия</th>
                  <th className="py-2.5 px-4 text-right">Верно</th>
                  <th className="py-2.5 px-4 text-right">Серия</th>
                  <th className="py-2.5 pl-4 text-right">Счёт</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#172C49]">
                {progress.recentRuns.map((run) => {
                  const pct = Math.round((run.correctCount / run.totalQuestions) * 100);
                  return (
                    <tr key={run.id}>
                      <td className="py-3 pr-4 text-xs text-[#94A3B8] whitespace-nowrap">
                        {formatDate(run.dateIso)}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#F8FAFC]">{run.modeLabel}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#38BDF8]">
                        {run.correctCount}/{run.totalQuestions} ({pct}%)
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2DD4BF]">
                        {run.maxStreak}
                      </td>
                      <td className="py-3 pl-4 text-right font-mono font-bold tabular-nums text-[#FBBF24]">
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
