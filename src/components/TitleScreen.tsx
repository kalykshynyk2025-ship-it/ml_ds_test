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
      {/* Hero section: Editorial 2-column cosmic split */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#00F5FF]">
              12 уровней сложности · 360 уникальных вопросов · 10 культурных традиций
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#F4F7FF] sm:text-5xl text-balance leading-[1.16]">
              Испытание аналитика сквозь{' '}
              <span className="text-[#B6FF00]">предания народов</span> России
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#C9D0EE]">
              Двенадцать тестов по 30 вопросов в каждом — от очень простого введения (Уровень 1) и
              базового теста (Уровень 2) до задач уровня Principal (Уровень 12). Для каждого ответа
              доступны простой разбор «Не понял», примеры из бизнеса, иммерсивного театра и
              продвижения культур.
            </p>
          </div>

          {/* Unboxed cosmic quantitative summary */}
          <div className="mt-8 border-t border-[#00F5FF]/25 pt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <div className="text-xs font-medium text-[#A9B2D8]">Всего вопросов</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#F4F7FF] tabular-nums">
                {QUESTIONS.length}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#A9B2D8]">Пройдено уровней</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#00F5FF] tabular-nums">
                {completedLevelsCount} / 12
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#A9B2D8]">Общая точность</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#FF2A9D] tabular-nums">
                {progress.totalAnswered > 0 ? `${accuracy}%` : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#A9B2D8]">Лучший счёт</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#B6FF00] tabular-nums">
                {progress.bestScore.toLocaleString('ru-RU')}
              </div>
            </div>
          </div>
        </div>

        {/* Right Primary Mode Card — Strict sculpted chamfered neon frame */}
        <div className="lg:col-span-5 strict-frame flex glow-lime">
          <div className="strict-frame-inner flex w-full flex-col justify-between bg-[#0E0826]/95 p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#00F5FF]">
                <span>
                  Уровень {activeLevelInfo.id} из 12 · {activeLevelInfo.difficultyLabel}
                </span>
                <span className="tabular-nums text-[#FFE600]">30 вопросов</span>
              </div>
              <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
                {activeLevelInfo.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C9D0EE]">
                {activeLevelInfo.description}
              </p>

              {levelRecord ? (
                <div className="mt-3 text-xs font-semibold text-[#B6FF00] tabular-nums">
                  Ваш рекорд: {levelRecord.bestScore.toLocaleString('ru-RU')} баллов ·{' '}
                  {levelRecord.bestAccuracy}% точности
                </div>
              ) : (
                <div className="mt-3 text-xs font-medium text-[#A9B2D8]">
                  Звание испытания: {activeLevelInfo.rankName}
                </div>
              )}

              {/* Timer segmented toggle */}
              <div className="mt-5">
                <div className="text-xs font-semibold text-[#A9B2D8] mb-2">Режим времени</div>
                <div className="grid grid-cols-2 gap-1.5 shape-cosmic-soft bg-[#070316] p-1.5 border border-[#2F2260]">
                  <button
                    type="button"
                    onClick={() => setTimedExam(true)}
                    className={`flex items-center justify-center gap-2 shape-btn-organic px-3 py-2 text-xs font-bold whitespace-nowrap transition-all duration-150 ${
                      timedExam
                        ? 'bg-[#00F5FF] text-[#060312]'
                        : 'text-[#C2C9E6] hover:text-[#F4F7FF]'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>Таймер {activeLevelInfo.recommendedMinutes} мин</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimedExam(false)}
                    className={`flex items-center justify-center gap-2 shape-btn-organic px-3 py-2 text-xs font-bold whitespace-nowrap transition-all duration-150 ${
                      !timedExam
                        ? 'bg-[#FF2A9D] text-[#060312]'
                        : 'text-[#C2C9E6] hover:text-[#F4F7FF]'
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
                className="flex w-full items-center justify-center gap-2 shape-btn-arc bg-[#B6FF00] px-5 py-3.5 text-sm font-extrabold text-[#060312] whitespace-nowrap transition-all duration-150 hover:bg-[#CFFF4D] glow-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6FF00]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Начать Уровень {selectedLevel} (30 вопросов)</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onStartGame({ mode: 'expedition_10', level: selectedLevel, timed: false })
                }
                className="flex w-full items-center justify-center gap-2 shape-btn-strict border border-[#00F5FF]/55 bg-[#150C38] px-5 py-2.5 text-sm font-bold text-[#00F5FF] whitespace-nowrap transition-colors duration-150 hover:bg-[#00F5FF]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F5FF]"
              >
                <Compass className="h-4 w-4" />
                <span>Быстрая экспедиция (10 вопросов)</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-[#C2C9E6] transition-colors hover:text-[#FFE600]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#B6FF00]" />
                    <span className="text-[#B6FF00]">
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
        </div>
      </section>

      <div className="cosmic-divider my-10" aria-hidden="true" />

      {/* 12 Difficulty Levels Selector — Alternating soft organic & wave shapes */}
      <section>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F4F7FF]">
              Двенадцать ступеней сложности
            </h2>
            <p className="mt-1 text-sm text-[#C2C9E6]">
              От Уровня 1 («Очень просто») до Уровня 12 («Очень сложно»). Каждый тест содержит 30
              уникальных вопросов.
            </p>
          </div>
          <span className="text-xs font-bold text-[#00F5FF] tabular-nums">
            Выбран: Уровень {selectedLevel} / 12
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS_META.map((lvl, idx) => {
            const isSelected = selectedLevel === lvl.id;
            const rec = progress.levelRecords?.[lvl.id];
            const isPassed = rec && rec.bestAccuracy >= 70;
            const shapeClass =
              idx % 3 === 0
                ? 'shape-cosmic-soft'
                : idx % 3 === 1
                  ? 'shape-panel-wave'
                  : 'shape-cosmic-orb';

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onSelectLevel(lvl.id)}
                className={`flex flex-col justify-between ${shapeClass} border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6FF00] ${
                  isSelected
                    ? 'border-[#B6FF00] bg-[#1A1238] glow-lime'
                    : 'border-[#33236B] cosmic-glass hover:border-[#00F5FF] hover:-translate-y-0.5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        isSelected ? 'text-[#B6FF00]' : 'text-[#00F5FF]'
                      }`}
                    >
                      Уровень {lvl.id}
                    </span>
                    <span
                      className={`font-semibold ${
                        lvl.id <= 2
                          ? 'text-[#00FF9C]'
                          : lvl.id >= 10
                            ? 'text-[#FF2A9D]'
                            : 'text-[#FFE600]'
                      }`}
                    >
                      {lvl.difficultyLabel}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-sm sm:text-base font-bold text-[#F4F7FF] leading-snug">
                    {lvl.title}
                  </div>
                  <div className="mt-1 text-xs text-[#A9B2D8] line-clamp-2">{lvl.rankName}</div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#2E2060] flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-[#9BA4CC]">
                    {lvl.isSourceExam ? 'Исходный тест' : '30 вопросов'}
                  </span>
                  {rec ? (
                    <span className={isPassed ? 'font-bold text-[#B6FF00]' : 'text-[#00F5FF]'}>
                      Лучший: {rec.bestAccuracy}%
                    </span>
                  ) : (
                    <span className="text-[#808AB5]">Не пройден</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="cosmic-divider my-10" aria-hidden="true" />

      {/* Topic Practice Section */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
            Тренировка по теме (Уровень {selectedLevel})
          </h2>
          <p className="mt-1 text-sm text-[#C2C9E6]">
            Отработайте выбранное направление на сложности Уровня {selectedLevel} без таймера.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap items-center gap-1 shape-cosmic-soft border border-[#33236B] bg-[#0B0620] p-1">
            {TOPICS.map((topicId) => {
              const active = selectedTopic === topicId;
              return (
                <button
                  key={topicId}
                  type="button"
                  onClick={() => setSelectedTopic(topicId)}
                  className={`shape-btn-organic px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? 'bg-[#FF2A9D] text-[#060312]'
                      : 'text-[#C2C9E6] hover:text-[#F4F7FF]'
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
            className="inline-flex items-center gap-2 shape-btn-strict bg-[#00F5FF] px-4 py-2.5 text-xs font-extrabold text-[#060312] whitespace-nowrap transition-colors duration-150 hover:bg-[#B6FF00]"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Тренировать ({topicCountInLevel})</span>
          </button>
        </div>
      </section>

      {/* 10 Peoples Cultural Grid */}
      <section className="mt-12">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-display text-2xl font-bold text-[#F4F7FF]">
            Десять земель и традиций
          </h2>
          <span className="text-xs font-medium text-[#A9B2D8]">
            Нажмите на любой народ, чтобы пройти его 3 вопроса на Уровне {selectedLevel}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {REALMS.map((realm, idx) => {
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
                style={{ borderColor: isMastered ? realm.accentHex : 'rgba(67, 46, 138, 0.7)' }}
                className={`group flex flex-col justify-between ${
                  idx % 2 === 0 ? 'shape-cosmic-soft' : 'shape-panel-wave'
                } border cosmic-glass p-4 text-left transition-all duration-150 hover:-translate-y-1 hover:border-[#B6FF00] glow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6FF00]`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <RealmEmblem realmId={realm.id} color={realm.accentHex} size={40} />
                    {isMastered && (
                      <span
                        className="text-[11px] font-bold"
                        style={{ color: realm.accentHex }}
                      >
                        Освоено
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-[#F4F7FF] group-hover:text-[#B6FF00] transition-colors">
                    {realm.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#C2C9E6] leading-snug">
                    {realm.topicLabel}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#2E2060] flex items-center justify-between text-[11px] text-[#9BA4CC]">
                  <span className="truncate">{realm.guardian}</span>
                  <span className="tabular-nums shrink-0 text-[#00F5FF]">Ур. {selectedLevel} · 3</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
