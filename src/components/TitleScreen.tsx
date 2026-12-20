import React, { useState } from 'react';
import { ArrowRight, Check, Clock, Compass, Layers, Link2 } from 'lucide-react';
import { MINI_COURSES, TOTAL_LESSONS_COUNT } from '../data/courses';
import { LEVEL_META_MAP, LEVELS_META } from '../data/levelsMeta';
import { QUESTIONS, QUESTIONS_BY_LEVEL } from '../data/questions';
import { REALMS, TOPIC_LABELS } from '../data/realms';
import { SPACE_ASSETS } from '../data/spaceAssets';
import { GameMode, RealmId, SavedProgress, TopicId } from '../types/game';
import { RealmEmblem } from './RealmEmblems';
import { SpaceIcon, SpaceIconName } from './SpaceIcons';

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
  onOpenCourses?: () => void;
  onOpenInterview?: () => void;
}

const TOPICS: TopicId[] = ['ml_ds', 'sql_etl', 'spark_hadoop', 'json_python', 'git'];
const SHARED_PUBLIC_URL =
  'https://ais-pre-3uyjtmc6wyfaa5y6cped2n-505585068255.europe-west2.run.app';

const LEVEL_ICONS: SpaceIconName[] = [
  'moon',
  'earth',
  'satellite',
  'rover',
  'telescope',
  'planetBlue',
  'planet',
  'comet',
  'dish',
  'station',
  'galaxy',
  'sun',
  'helmet',
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  progress,
  selectedLevel,
  onSelectLevel,
  onStartGame,
  onOpenCourses,
  onOpenInterview,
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
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Effectful First Screen: Full-Width Cosmic Expedition Showcase */}
      <section className="relative overflow-hidden rounded-3xl border border-[#38BDF8]/25 bg-[#060D1E] shadow-2xl">
        <img
          src={SPACE_ASSETS.starshipHero}
          alt="Космический корабль летит мимо планеты с кольцами сквозь звёзды и астероиды"
          className="absolute inset-0 h-full w-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#040812]/94 via-[#061026]/82 to-[#040812]/38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#040812]/90 via-transparent to-[#040812]/40"
        />

        <div className="relative z-10 grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-12">
          {/* Left Hero Narrative */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#7DD3FC]">
              <SpaceIcon name="galaxy" size={20} />
              <span>
                {LEVELS_META.length} космических миссий · {QUESTIONS.length} вопросов · 10 традиций России
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F8FAFC] text-balance leading-[1.12]">
              СКАЗАНИЯ О ДАННЫХ
            </h1>

            <p className="mt-3 text-lg sm:text-xl font-medium text-[#38BDF8] max-w-xl">
              Твоя экспедиция в мир аналитики начинается здесь
            </p>

            <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              Выбирайте орбиту сложности от Уровня 1 до Уровня 12. На каждом варианте ответа
              доступен простой разбор «Не понял», примеры из бизнеса, иммерсивного театра и
              продвижения культур народов России.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() =>
                  onStartGame({ mode: 'level_30', level: selectedLevel, timed: timedExam })
                }
                className="inline-flex items-center gap-2.5 rounded-2xl bg-[#F59E0B] px-6 py-3.5 text-sm sm:text-base font-extrabold text-[#040812] whitespace-nowrap transition-all duration-150 hover:bg-[#FBBF24] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
              >
                <SpaceIcon name="rocket" size={22} />
                <span>Начать экспедицию</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onStartGame({ mode: 'expedition_10', level: selectedLevel, timed: false })
                }
                className="inline-flex items-center gap-2 rounded-2xl border border-[#38BDF8]/45 bg-[#08152E]/85 px-5 py-3.5 text-sm font-semibold text-[#E0F2FE] whitespace-nowrap backdrop-blur-sm transition-colors hover:border-[#38BDF8] hover:bg-[#0E244D]"
              >
                <Compass className="h-4 w-4 text-[#38BDF8]" />
                <span>Быстрый полёт (10 вопросов)</span>
              </button>
            </div>
          </div>

          {/* Right Composition: Subtle floating planet/astronaut badge + Selected Mission Launcher */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#38BDF8]/25 bg-[#071124]/85 p-5 sm:p-6 backdrop-blur-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#38BDF8]">
                  Миссия {activeLevelInfo.id} из {LEVELS_META.length} ·{' '}
                  {activeLevelInfo.difficultyLabel}
                </div>
                <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
                  {activeLevelInfo.title}
                </h2>
              </div>
              <div className="animate-ship-float shrink-0">
                <SpaceIcon name={LEVEL_ICONS[selectedLevel - 1] ?? 'planet'} size={42} />
              </div>
            </div>

            <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#CBD5E1]">
              {activeLevelInfo.description}
            </p>

            {levelRecord ? (
              <div className="mt-3 text-xs font-semibold text-[#2DD4BF] tabular-nums">
                Рекорд орбиты: {levelRecord.bestScore.toLocaleString('ru-RU')} ·{' '}
                {levelRecord.bestAccuracy}% точности
              </div>
            ) : (
              <div className="mt-3 text-xs font-medium text-[#94A3B8]">
                Статус за прохождение: {activeLevelInfo.rankName}
              </div>
            )}

            {/* Timer segmented toggle */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-[#040916] p-1 border border-[#1E3A5F]">
              <button
                type="button"
                onClick={() => setTimedExam(true)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  timedExam
                    ? 'bg-[#22D3EE] text-[#040812]'
                    : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{activeLevelInfo.recommendedMinutes} мин</span>
              </button>
              <button
                type="button"
                onClick={() => setTimedExam(false)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  !timedExam
                    ? 'bg-[#38BDF8] text-[#040812]'
                    : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Без таймера</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#94A3B8] transition-colors hover:text-[#FBBF24]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2DD4BF]" />
                  <span className="text-[#2DD4BF]">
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

      {/* Clean Full-Width Expedition Stats Strip */}
      <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 border-b border-[#1E3A5F]/70 pb-7">
        <div className="flex items-center gap-3">
          <SpaceIcon name="star" size={30} />
          <div>
            <div className="text-xs text-[#94A3B8]">Всего заданий</div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-[#F8FAFC] tabular-nums">
              {QUESTIONS.length}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <SpaceIcon name="planet" size={30} />
          <div>
            <div className="text-xs text-[#94A3B8]">Пройдено уровней</div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-[#38BDF8] tabular-nums">
              {completedLevelsCount} / {LEVELS_META.length}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <SpaceIcon name="telescope" size={30} />
          <div>
            <div className="text-xs text-[#94A3B8]">Общая точность</div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-[#2DD4BF] tabular-nums">
              {progress.totalAnswered > 0 ? `${accuracy}%` : '—'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <SpaceIcon name="astronaut" size={30} />
          <div>
            <div className="text-xs text-[#94A3B8]">Лучший счёт</div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-[#FBBF24] tabular-nums">
              {progress.bestScore.toLocaleString('ru-RU')}
            </div>
          </div>
        </div>
      </section>

      {onOpenCourses && (
        <section className="mt-7">
          <div className="flex flex-col gap-4 rounded-2xl space-panel p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#38BDF8]/30 bg-[#040916]/80">
                <SpaceIcon name="telescope" size={28} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#22D3EE] tabular-nums">
                  {MINI_COURSES.length} мини-курсов · {TOTAL_LESSONS_COUNT} уроков · пройдено{' '}
                  {(progress.completedLessonIds ?? []).length}
                </div>
                <h2 className="mt-0.5 font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
                  Практические мини-курсы DS, ML и инструментов
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#CBD5E1]">
                  Python, SQL, A/B, статистика, Superset, Sheets, n8n, Git, Excel, датасеты,
                  ETL/Airflow, Spark и оценка LLM в продакшене.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onOpenInterview && (
                <button
                  type="button"
                  onClick={onOpenInterview}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-3 text-sm font-bold text-[#040812] whitespace-nowrap transition-colors hover:bg-[#FBBF24]"
                >
                  <SpaceIcon name="helmet" size={18} />
                  <span>Интервью</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenCourses}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#22D3EE] px-4 py-3 text-sm font-bold text-[#040812] whitespace-nowrap transition-colors hover:bg-[#67E8F9]"
              >
                <span>Открыть курсы</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 12 Difficulty Levels Selector */}
      <section className="mt-9">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div className="flex items-center gap-2.5">
            <SpaceIcon name="station" size={28} />
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">
                Орбиты сложности и подготовка к интервью
              </h2>
              <p className="mt-0.5 text-sm text-[#94A3B8]">
                От Уровня 1 («Очень просто») до Уровня 12 («Очень сложно») + Уровень 13
                («Собеседование DS/ML») — по 30 вопросов.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#38BDF8] tabular-nums">
            Выбрано: Уровень {selectedLevel} / {LEVELS_META.length}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS_META.map((lvl, idx) => {
            const isSelected = selectedLevel === lvl.id;
            const rec = progress.levelRecords?.[lvl.id];
            const isPassed = rec && rec.bestAccuracy >= 70;

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onSelectLevel(lvl.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
                  isSelected
                    ? 'border-[#F59E0B] bg-[#10203E]/95 ring-1 ring-[#F59E0B]/60'
                    : 'space-panel hover:border-[#38BDF8]/60 hover:-translate-y-0.5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#38BDF8] tabular-nums">
                      Уровень {lvl.id}
                    </span>
                    <SpaceIcon name={LEVEL_ICONS[idx] ?? 'planet'} size={22} />
                  </div>
                  <div className="mt-2 font-display text-sm sm:text-base font-bold text-[#F8FAFC] leading-snug">
                    {lvl.title}
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#94A3B8]">
                    {lvl.difficultyLabel} · {lvl.rankName}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#1E3A5F]/60 flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-[#94A3B8]">
                    {lvl.isSourceExam ? 'Исходный тест' : '30 вопросов'}
                  </span>
                  {rec ? (
                    <span className={isPassed ? 'font-bold text-[#2DD4BF]' : 'text-[#FBBF24]'}>
                      Лучший: {rec.bestAccuracy}%
                    </span>
                  ) : (
                    <span className="text-[#64748B]">Не пройден</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="orbit-divider my-10" aria-hidden="true" />

      {/* Topic Practice Section */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-2.5">
          <SpaceIcon name="dish" size={28} className="mt-0.5" />
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">
              Тренировка по направлению (Уровень {selectedLevel})
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Изучите конкретную тему без ограничения по времени.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#1E3A5F] bg-[#060F21] p-1">
            {TOPICS.map((topicId) => {
              const active = selectedTopic === topicId;
              return (
                <button
                  key={topicId}
                  type="button"
                  onClick={() => setSelectedTopic(topicId)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#38BDF8] text-[#040812]'
                      : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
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
            className="inline-flex items-center gap-2 rounded-xl bg-[#22D3EE] px-4 py-2.5 text-xs font-bold text-[#040812] whitespace-nowrap transition-colors hover:bg-[#67E8F9]"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Тренировать ({topicCountInLevel})</span>
          </button>
        </div>
      </section>

      {/* 10 Peoples Cultural Grid */}
      <section className="mt-12">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div className="flex items-center gap-2.5">
            <SpaceIcon name="earth" size={28} />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">
              Десять миров и традиций России
            </h2>
          </div>
          <span className="text-xs font-medium text-[#94A3B8]">
            Нажмите на любой народ — 3 вопроса на Уровне {selectedLevel}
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
                style={{ borderColor: isMastered ? realm.accentHex : 'rgba(56, 189, 248, 0.2)' }}
                className="group flex flex-col justify-between rounded-2xl border space-panel p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <RealmEmblem realmId={realm.id} color={realm.accentHex} size={38} />
                    {isMastered && (
                      <span
                        className="text-[11px] font-bold"
                        style={{ color: realm.accentHex }}
                      >
                        Освоено
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition-colors">
                    {realm.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#CBD5E1] leading-snug">{realm.topicLabel}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#1E3A5F]/60 flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span className="truncate">{realm.guardian}</span>
                  <span className="tabular-nums shrink-0 text-[#38BDF8]">Ур. {selectedLevel} · 3</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
