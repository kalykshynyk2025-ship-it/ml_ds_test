import React from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import { REALMS } from '../data/realms';
import { QUESTIONS } from '../data/questions';
import { RealmId, SavedProgress } from '../types/game';
import { RealmEmblem } from './RealmEmblems';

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
        <p className="text-xs font-medium text-[#6B7280]">
          Этнокультурный атлас · 10 традиций России · 36 вопросов на каждый народ
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#171A1F] sm:text-4xl text-balance">
          Народы, духи и ветви аналитики данных
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525866]">
          Каждая земля связывает фольклорный образ и традиционный орнамент одного из народов России с
          ключевой областью анализа данных — на всех 12 уровнях сложности.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {REALMS.map((realm) => {
          const realmQuestions = QUESTIONS.filter((q) => q.realmId === realm.id);
          const solvedCount = realmQuestions.filter((q) =>
            progress.solvedQuestionIds.includes(q.id)
          ).length;
          const isMastered = progress.masteredRealms.includes(realm.id);

          return (
            <article
              key={realm.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DFDBD0] bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="shrink-0 rounded-xl border border-[#EAE5DA] bg-[#F8F6F1] p-2.5">
                      <RealmEmblem realmId={realm.id} color={realm.accentHex} size={46} />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-[#6B7280]">{realm.region}</div>
                      <h2 className="mt-0.5 font-display text-2xl font-bold text-[#171A1F]">
                        {realm.name}
                      </h2>
                    </div>
                  </div>

                  {isMastered && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5C4D] shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Освоено</span>
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#434954]">
                  <span>Символ: {realm.symbolName}</span>
                  <span aria-hidden="true">·</span>
                  <span>Хранитель: {realm.guardian}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#171A1F]">{realm.topicLabel}</span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#525866]">{realm.loreSummary}</p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#F0EDE6] pt-4">
                <div className="text-xs text-[#6B7280]">
                  Решено вопросов:{' '}
                  <span className="font-mono font-semibold text-[#171A1F] tabular-nums">
                    {solvedCount} / {realmQuestions.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onStartRealm(realm.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#171A1F] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#2C313A]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Пройти 3 вопроса (Ур. {selectedLevel})</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
