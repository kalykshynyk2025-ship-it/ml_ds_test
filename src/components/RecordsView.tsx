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
          <p className="text-xs font-semibold text-[#00F5FF]">Личная статистика</p>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F4F7FF] sm:text-4xl">
            Достижения и история попыток
          </h1>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 self-start shape-btn-strict border border-[#3B2A75] bg-[#120A2D] px-3.5 py-2 text-xs font-bold text-[#C2C9E6] transition-colors hover:border-[#FF2A9D] hover:text-[#FF2A9D]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Сбросить прогресс</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shape-cosmic-soft border border-[#FF2A9D]/55 bg-[#FF2A9D]/10 px-3.5 py-2 text-xs">
            <span className="font-bold text-[#FFD1EA]">Очистить все рекорды?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="shape-btn-strict bg-[#FF2A9D] px-3 py-1 font-extrabold text-[#060312] hover:bg-[#FF55B2]"
            >
              Да, сбросить
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="shape-btn-organic border border-[#3B2A75] bg-[#140B33] px-3 py-1 font-semibold text-[#F4F7FF]"
            >
              Отмена
            </button>
          </div>
        )}
      </div>

      {/* Summary KPI Row */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="shape-cosmic-soft border border-[#3B2A75] cosmic-glass p-5">
          <div className="text-xs font-medium text-[#A9B2D8]">Лучший счёт</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#B6FF00] tabular-nums">
            {progress.bestScore.toLocaleString('ru-RU')}
          </div>
        </div>
        <div className="shape-panel-wave border border-[#3B2A75] cosmic-glass p-5">
          <div className="text-xs font-medium text-[#A9B2D8]">Всего ответов</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#00F5FF] tabular-nums">
            {progress.totalAnswered}
          </div>
        </div>
        <div className="shape-cosmic-soft border border-[#3B2A75] cosmic-glass p-5">
          <div className="text-xs font-medium text-[#A9B2D8]">Средняя точность</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#FF2A9D] tabular-nums">
            {progress.totalAnswered > 0 ? `${overallAccuracy}%` : '—'}
          </div>
        </div>
        <div className="shape-panel-wave border border-[#3B2A75] cosmic-glass p-5">
          <div className="text-xs font-medium text-[#A9B2D8]">Изучено вопросов</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#FFE600] tabular-nums">
            {progress.solvedQuestionIds.length} / {QUESTIONS.length}
          </div>
        </div>
      </div>

      {/* 12 Levels Progress Grid */}
      <section className="mt-8 shape-cosmic-soft border border-[#3B2A75] cosmic-glass p-6 glow-card">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
          Прогресс по 12 уровням сложности
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS_META.map((lvl, idx) => {
            const rec = progress.levelRecords?.[lvl.id];
            const passed = rec && rec.bestAccuracy >= 70;
            return (
              <div
                key={lvl.id}
                className={`${
                  idx % 2 === 0 ? 'shape-cosmic-soft' : 'shape-panel-wave'
                } border p-4 ${
                  passed
                    ? 'border-[#B6FF00]/60 bg-[#B6FF00]/[0.09]'
                    : 'border-[#2E2060] bg-[#0B0620]/90'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#00F5FF] tabular-nums">
                    Уровень {lvl.id}
                  </span>
                  <span className="text-[#A9B2D8]">{lvl.difficultyLabel}</span>
                </div>
                <div className="mt-1 font-display text-sm font-bold text-[#F4F7FF]">
                  {lvl.title}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#C2C9E6]">
                    {rec ? `Рекорд: ${rec.bestScore.toLocaleString('ru-RU')}` : 'Не пройден'}
                  </span>
                  {rec && (
                    <span className={passed ? 'font-bold text-[#B6FF00]' : 'text-[#FFE600]'}>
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
      <section className="mt-8 shape-panel-wave border border-[#3B2A75] cosmic-glass p-6 glow-card">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
          Коллекция оберегов ({progress.masteredRealms.length} / {REALMS.length})
        </h2>
        <p className="mt-1 text-xs text-[#A9B2D8]">
          Оберег земли открывается, когда вы безошибочно отвечаете на все вопросы этого народа в
          одной сессии.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {REALMS.map((realm, idx) => {
            const unlocked = progress.masteredRealms.includes(realm.id);
            return (
              <div
                key={realm.id}
                style={{ borderColor: unlocked ? realm.accentHex : 'rgba(46, 32, 96, 0.9)' }}
                className={`flex flex-col items-center ${
                  idx % 2 === 0 ? 'shape-cosmic-soft' : 'shape-panel-wave'
                } border p-4 text-center transition-opacity ${
                  unlocked ? 'bg-[#140B33]' : 'bg-[#0A051A] opacity-45'
                }`}
              >
                <RealmEmblem
                  realmId={realm.id}
                  color={unlocked ? realm.accentHex : '#6B7299'}
                  size={38}
                />
                <div className="mt-2.5 font-display text-xs sm:text-sm font-bold text-[#F4F7FF]">
                  {realm.name}
                </div>
                <div className="mt-0.5 text-[11px] text-[#A9B2D8]">
                  {unlocked ? realm.symbolName : 'Не открыт'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Run History Table */}
      <section className="mt-8 strict-frame-cyan">
        <div className="strict-frame-inner-sm bg-[#0E0826]/95 p-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
            Последние игры
          </h2>
          {progress.recentRuns.length === 0 ? (
            <p className="mt-4 text-sm text-[#A9B2D8]">
              Пока нет завершённых игр. Пройдите первый тест, чтобы увидеть историю результатов.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#2E2060] text-xs font-semibold text-[#A9B2D8]">
                    <th className="py-2.5 pr-4">Дата</th>
                    <th className="py-2.5 px-4">Режим</th>
                    <th className="py-2.5 px-4 text-right">Верно</th>
                    <th className="py-2.5 px-4 text-right">Серия</th>
                    <th className="py-2.5 pl-4 text-right">Счёт</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24184E]">
                  {progress.recentRuns.map((run) => {
                    const pct = Math.round((run.correctCount / run.totalQuestions) * 100);
                    return (
                      <tr key={run.id}>
                        <td className="py-3 pr-4 text-xs text-[#A9B2D8] whitespace-nowrap">
                          {formatDate(run.dateIso)}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#F4F7FF]">{run.modeLabel}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#00F5FF]">
                          {run.correctCount}/{run.totalQuestions} ({pct}%)
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#FF2A9D]">
                          {run.maxStreak}
                        </td>
                        <td className="py-3 pl-4 text-right font-mono font-bold tabular-nums text-[#B6FF00]">
                          {run.score.toLocaleString('ru-RU')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
