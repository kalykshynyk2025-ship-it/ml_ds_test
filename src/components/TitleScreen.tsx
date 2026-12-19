import React, { useState } from 'react';
import { Check, Clock, Compass, Layers, Link2, Play } from 'lucide-react';
import { LEVEL_META_MAP, LEVELS_META } from '../data/levelsMeta';
import { QUESTIONS, QUESTIONS_BY_LEVEL } from '../data/questions';
import { REALMS, TOPIC_LABELS } from '../data/realms';
import { GameMode, RealmId, SavedProgress, TopicId } from '../types/game';
import { RealmEmblem } from './RealmEmblems';

interface TitleScreenProps {
  progress: SavedProgress;
  selectedLevel: number;
  onSelectLevel: (level: number) => void;
  onStartGame: (options: {
    mode: GameMode;
    level: number;
    timed: boolean;
    topicId?: TopicId;
    realmId?: RealmId;
  }) => void;
}

const TOPICS: TopicId[] = ['ml_ds', 'sql_etl', 'spark_hadoop', 'json_python', 'git'];
const SHARED_PUBLIC_URL =
  'https://ais-pre-3uyjtmc6wyfaa5y6cped2n-505585068255.europe-west2.run.app';

export const TitleScreen: React.FC<TitleScreenProps> = ({
  progress,
  selectedLevel,
  onSelectLevel,
  onStartGame,
}) => {
  const [timedExam, setTimedExam] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<TopicId>('ml_ds');
  const [copiedLink, setCopiedLink] = useState(false);

  const activeLevelInfo = LEVEL_META_MAP[selectedLevel] ?? LEVELS_META[0];
  const levelRecord = progress.levelRecords?.[selectedLevel];
  const levelQuestions = QUESTIONS_BY_LEVEL[selectedLevel] ?? [];
  const topicCountInLevel = levelQuestions.filter((q) => q.topicId === selectedTopic).length;

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const completedLevelsCount = Object.values(progress.levelRecords ?? {}).filter(
    (rec) => rec.bestAccuracy >= 70
  ).length;

  const handleCopyShareLink = async () => {
    const baseUrl =
      typeof window !== 'undefined' && window.location.hostname.includes('ais-dev-')
        ? SHARED_PUBLIC_URL
        : typeof window !== 'undefined'
          ? `${window.location.origin}${window.location.pathname}`
          : SHARED_PUBLIC_URL;
    const shareUrl = `${baseUrl}?mode=level_30&level=${selectedLevel}&timed=${
      timedExam ? '1' : '0'
    }&autostart=1`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero section: Editorial 2-column split */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-[#525866]">
              12 уровней сложности · 360 уникальных вопросов · 10 культурных традиций
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#171A1F] sm:text-5xl text-balance leading-[1.12]">
              Испытание аналитика сквозь предания народов России
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#434954]">
              Двенадцать тестов по 30 вопросов в каждом — от очень простого введения (Уровень 1) и
              базового теста из программы (Уровень 2) до сложнейших задач уровня Principal (Уровень
              12) по SQL, Spark, Hadoop, ML, Python, JSON и Git.
            </p>
          </div>

          {/* Unboxed quantitative progress summary */}
          <div className="mt-8 border-t border-[#E3DFD6] pt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Всего вопросов</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
                {QUESTIONS.length}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Пройдено уровней</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
                {completedLevelsCount} / 12
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Общая точность</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[#171A1F] tabular-nums">
                {progress.totalAnswered > 0 ? `${accuracy}%` : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Лучший счёт</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[#0F5C4D] tabular-nums">
                {progress.bestScore.toLocaleString('ru-RU')}
              </div>
            </div>
          </div>
        </div>

        {/* Right Primary Mode Card for Selected Level */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#DFDBD0] bg-white p-6 sm:p-7 shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#6B7280]">
              <span>
                Уровень {activeLevelInfo.id} из 12 · {activeLevelInfo.difficultyLabel}
              </span>
              <span className="tabular-nums">30 вопросов</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#171A1F]">
              {activeLevelInfo.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#525866]">
              {activeLevelInfo.description}
            </p>

            {levelRecord ? (
              <div className="mt-3 text-xs font-medium text-[#0F5C4D] tabular-nums">
                Ваш рекорд на уровне: {levelRecord.bestScore.toLocaleString('ru-RU')} баллов ·{' '}
                {levelRecord.bestAccuracy}% точности
              </div>
            ) : (
              <div className="mt-3 text-xs font-medium text-[#6B7280]">
                Звание испытания: {activeLevelInfo.rankName}
              </div>
            )}

            {/* Timer segmented toggle */}
            <div className="mt-5">
              <div className="text-xs font-medium text-[#525866] mb-2">Режим времени</div>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F1EFE9] p-1">
                <button
                  type="button"
                  onClick={() => setTimedExam(true)}
                  className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                    timedExam
                      ? 'bg-white text-[#171A1F] shadow-sm'
                      : 'text-[#525866] hover:text-[#171A1F]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>Таймер {activeLevelInfo.recommendedMinutes} мин</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTimedExam(false)}
                  className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                    !timedExam
                      ? 'bg-white text-[#171A1F] shadow-sm'
                      : 'text-[#525866] hover:text-[#171A1F]'
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Без таймера</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() =>
                onStartGame({ mode: 'level_30', level: selectedLevel, timed: timedExam })
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F5C4D] px-5 py-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#0B463B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Начать Уровень {selectedLevel} (30 вопросов)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onStartGame({ mode: 'expedition_10', level: selectedLevel, timed: false })
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-5 py-2.5 text-sm font-semibold text-[#171A1F] whitespace-nowrap transition-colors duration-150 hover:bg-[#EFECE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
            >
              <Compass className="h-4 w-4" />
              <span>Быстрая экспедиция (10 вопросов уровня {selectedLevel})</span>
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-[#525866] transition-colors hover:text-[#0F5C4D]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0F5C4D]" />
                  <span className="text-[#0F5C4D]">
                    Ссылка на Уровень {selectedLevel} скопирована
                  </span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Скопировать ссылку на Уровень {selectedLevel}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      <div className="ornament-divider my-9" aria-hidden="true" />

      {/* 12 Difficulty Levels Selector */}
      <section>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#171A1F]">
              Двенадцать ступеней сложности
            </h2>
            <p className="mt-1 text-sm text-[#525866]">
              Выберите уровень: от 1 («Очень просто») до 12 («Очень сложно»). Каждый тест содержит
              30 уникальных вопросов.
            </p>
          </div>
          <span className="text-xs font-medium text-[#6B7280] tabular-nums">
            Выбран: Уровень {selectedLevel} / 12
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS_META.map((lvl) => {
            const isSelected = selectedLevel === lvl.id;
            const rec = progress.levelRecords?.[lvl.id];
            const isPassed = rec && rec.bestAccuracy >= 70;

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onSelectLevel(lvl.id)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] ${
                  isSelected
                    ? 'border-[#0F5C4D] bg-[#F2F8F6] ring-1 ring-[#0F5C4D]'
                    : 'border-[#E3DFD6] bg-white hover:border-[#BDB6A7]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#171A1F] tabular-nums">
                      Уровень {lvl.id}
                    </span>
                    <span
                      className={`font-medium ${
                        lvl.id === 1
                          ? 'text-[#0F5C4D]'
                          : lvl.id >= 11
                            ? 'text-[#B91C1C]'
                            : 'text-[#6B7280]'
                      }`}
                    >
                      {lvl.difficultyLabel}
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-lg font-bold text-[#171A1F] leading-snug">
                    {lvl.title}
                  </div>
                  <div className="mt-1 text-xs text-[#525866] line-clamp-2">{lvl.rankName}</div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#ECE9E1] flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-[#6B7280]">
                    {lvl.isSourceExam ? 'Исходный тест' : '30 вопросов'}
                  </span>
                  {rec ? (
                    <span className={isPassed ? 'font-semibold text-[#0F5C4D]' : 'text-[#525866]'}>
                      Лучший: {rec.bestAccuracy}%
                    </span>
                  ) : (
                    <span className="text-[#8C919B]">Не пройден</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="ornament-divider my-9" aria-hidden="true" />

      {/* Topic Practice Section */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#171A1F]">
            Тренировка по теме (Уровень {selectedLevel})
          </h2>
          <p className="mt-1 text-sm text-[#525866]">
            Отработайте выбранное направление на сложности Уровня {selectedLevel} без таймера.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#ECE9E0] p-1">
            {TOPICS.map((topicId) => {
              const active = selectedTopic === topicId;
              return (
                <button
                  key={topicId}
                  type="button"
                  onClick={() => setSelectedTopic(topicId)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? 'bg-white text-[#171A1F] shadow-sm'
                      : 'text-[#525866] hover:text-[#171A1F]'
                  }`}
                >
                  {TOPIC_LABELS[topicId]}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() =>
              onStartGame({
                mode: 'topic_practice',
                level: selectedLevel,
                timed: false,
                topicId: selectedTopic,
              })
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#171A1F] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#2C313A]"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Тренировать ({topicCountInLevel})</span>
          </button>
        </div>
      </section>

      {/* 10 Peoples Cultural Grid */}
      <section className="mt-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-display text-2xl font-bold text-[#171A1F]">
            Десять земель и традиций
          </h2>
          <span className="text-xs font-medium text-[#6B7280]">
            Нажмите на любой народ, чтобы пройти его 3 вопроса на Уровне {selectedLevel}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {REALMS.map((realm) => {
            const isMastered = progress.masteredRealms.includes(realm.id);
            return (
              <button
                key={realm.id}
                type="button"
                onClick={() =>
                  onStartGame({
                    mode: 'realm_practice',
                    level: selectedLevel,
                    timed: false,
                    realmId: realm.id,
                  })
                }
                className="group flex flex-col justify-between rounded-xl border border-[#E3DFD6] bg-white p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#BDB6A7] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <RealmEmblem realmId={realm.id} color={realm.accentHex} size={38} />
                    {isMastered && (
                      <span className="text-[11px] font-semibold text-[#0F5C4D]">Освоено</span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-[#171A1F] group-hover:text-[#0F5C4D] transition-colors">
                    {realm.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#525866] leading-snug">
                    {realm.topicLabel}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F0EDE6] flex items-center justify-between text-[11px] text-[#6B7280]">
                  <span className="truncate">{realm.guardian}</span>
                  <span className="tabular-nums shrink-0">Ур. {selectedLevel} · 3</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
