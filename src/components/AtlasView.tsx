import React from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import { REALMS } from '../data/realms';
import { QUESTIONS } from '../data/questions';
import { RealmId, SavedProgress } from '../types/game';
import { RealmEmblem } from './RealmEmblems';
import { SpaceIcon } from './SpaceIcons';

interface AtlasViewProps {
  progress: SavedProgress;
  selectedLevel: number;
  onStartRealm: (realmId: RealmId) => void;
}

export const AtlasView: React.FC<AtlasViewProps> = ({
  progress,
  selectedLevel,
  onStartRealm,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
          <SpaceIcon name="galaxy" size={20} />
          <span>Этнокультурный звёздный атлас · 10 традиций России · 36 вопросов на народ</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-4xl text-balance">
          Народы, духи и ветви аналитики данных
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
          Каждый мир связывает фольклорный образ и традиционный орнамент одного из народов России с
          ключевой областью анализа данных — на всех 12 орбитах сложности.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {REALMS.map((realm) => {
          const realmQuestions = QUESTIONS.filter((q) => q.realmId === realm.id);
          const solvedCount = realmQuestions.filter((q) =>
            progress.solvedQuestionIds.includes(q.id)
          ).length;
          const isMastered = progress.masteredRealms.includes(realm.id);

          return (
            <article
              key={realm.id}
              style={{ borderColor: isMastered ? realm.accentHex : 'rgba(56, 189, 248, 0.22)' }}
              className="flex flex-col justify-between rounded-3xl border space-panel p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="shrink-0 rounded-2xl border border-[#1E3A5F] bg-[#040B1A] p-2.5">
                      <RealmEmblem realmId={realm.id} color={realm.accentHex} size={46} />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-[#94A3B8]">{realm.region}</div>
                      <h2
                        className="mt-0.5 font-display text-lg sm:text-xl font-bold"
                        style={{ color: realm.accentHex }}
                      >
                        {realm.name}
                      </h2>
                    </div>
                  </div>

                  {isMastered && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2DD4BF] shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Освоено</span>
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#CBD5E1]">
                  <span>Символ: {realm.symbolName}</span>
                  <span aria-hidden="true">·</span>
                  <span>Хранитель: {realm.guardian}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#F8FAFC]">{realm.topicLabel}</span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">{realm.loreSummary}</p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#1E3A5F]/60 pt-4">
                <div className="text-xs text-[#94A3B8]">
                  Решено:{' '}
                  <span className="font-mono font-bold text-[#2DD4BF] tabular-nums">
                    {solvedCount} / {realmQuestions.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onStartRealm(realm.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#38BDF8] px-4 py-2 text-xs font-bold text-[#040812] whitespace-nowrap transition-colors hover:bg-[#7DD3FC]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>3 вопроса (Ур. {selectedLevel})</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
