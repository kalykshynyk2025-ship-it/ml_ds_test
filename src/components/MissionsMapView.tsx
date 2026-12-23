import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  BONUS_COMPETENCIES,
  MISSIONS,
  REQUIRED_COMPETENCIES,
  TOTAL_MISSION_TASKS,
} from '../data/missions';
import { QUESTIONS } from '../data/questions';
import { LEVELS_META } from '../data/levelsMeta';
import { SPACE_ASSETS } from '../data/spaceAssets';
import { SavedProgress } from '../types/game';
import {
  COMPETENCY_LEVEL_COLORS,
  FORMAT_LABELS,
  MissionId,
  SkillEvaluation,
  TaskFormat,
} from '../types/missions';
import { buildFinalCompetencyReport } from '../utils/missionScoring';
import { CoreAiStar, MissionPlanet } from './MissionPlanets';
import { SpaceIcon } from './SpaceIcons';

interface MissionsMapViewProps {
  progress: SavedProgress;
  onStartMission: (missionId: MissionId) => void;
  onOpenReport: () => void;
  onOpenClassicQuiz: () => void;
  onOpenCourses: () => void;
  onOpenInterview: () => void;
}

const CENTER_X = 500;
const CENTER_Y = 278;
const ORBIT_SCALE = 0.88;

const STATUS_META: Record<
  SkillEvaluation['status'],
  { label: string; colorClass: string }
> = {
  confirmed: { label: 'Подтверждено', colorClass: 'text-[#34D399]' },
  in_progress: { label: 'В процессе', colorClass: 'text-[#FBBF24]' },
  gap: { label: 'Пробел', colorClass: 'text-[#FB7185]' },
  not_tested: { label: 'Не проверено', colorClass: 'text-[#94A3B8]' },
};

function getMissionCoords(orbitRx: number, orbitRy: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER_X + orbitRx * ORBIT_SCALE * Math.cos(rad),
    y: CENTER_Y + orbitRy * ORBIT_SCALE * Math.sin(rad),
  };
}

export const MissionsMapView: React.FC<MissionsMapViewProps> = ({
  progress,
  onStartMission,
  onOpenReport,
  onOpenClassicQuiz,
  onOpenCourses,
  onOpenInterview,
}) => {
  const missionResults = progress.missionResults ?? {};

  const recommendedMissionId = useMemo<MissionId>(() => {
    const nextUnfinished = MISSIONS.find((m) => !missionResults[m.id]);
    return nextUnfinished ? nextUnfinished.id : MISSIONS[0].id;
  }, [missionResults]);

  const [selectedId, setSelectedId] = useState<MissionId>(recommendedMissionId);

  const report = useMemo(
    () =>
      buildFinalCompetencyReport(
        MISSIONS,
        missionResults,
        REQUIRED_COMPETENCIES,
        BONUS_COMPETENCIES
      ),
    [missionResults]
  );

  const selectedMission = MISSIONS.find((m) => m.id === selectedId) ?? MISSIONS[0];
  const selectedAttempt = missionResults[selectedMission.id];
  const selectedFormats = useMemo(() => {
    const counts = new Map<TaskFormat, number>();
    for (const task of selectedMission.tasks) {
      counts.set(task.format, (counts.get(task.format) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [selectedMission]);

  const galaxyPercent = Math.round(
    (report.completedMissionsCount / report.totalMissionsCount) * 100
  );

  const recommendedCoords = useMemo(() => {
    const rec = MISSIONS.find((m) => m.id === recommendedMissionId) ?? MISSIONS[0];
    return getMissionCoords(rec.orbitRx, rec.orbitRy, rec.orbitAngleDeg);
  }, [recommendedMissionId]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-8 animate-mission-enter">
      {/* Compact cosmic expedition hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#38BDF8]/25 bg-[#060E1F]">
        <img
          src={SPACE_ASSETS.starshipHero}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-32"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#040812]/96 via-[#061024]/86 to-[#040812]/72"
        />
        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#22D3EE]">
              AI/ML и Python-разработка · {MISSIONS.length} миссий · {TOTAL_MISSION_TASKS} заданий
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight text-[#F8FAFC] text-balance">
              Звёздная система оценки компетенций
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
              Исследуй 8 миссий: Python и PyTorch, ASR, Reinforcement Learning, распределённое
              обучение и инференс (vLLM/SGLang), SQL и векторные БД, FastAPI, LLM-агенты и
              инженерию (Git, SDD, pytest, Docker). Обязательные навыки и дополнительные
              преимущества оцениваются строго раздельно.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onStartMission(recommendedMissionId)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#F59E0B] px-5 py-3 text-sm font-bold text-[#040812] transition-colors hover:bg-[#FBBF24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {report.completedMissionsCount === 0
                  ? 'Начать миссию 1'
                  : report.completedMissionsCount < MISSIONS.length
                    ? `Миссия ${MISSIONS.find((m) => m.id === recommendedMissionId)?.number}`
                    : 'Пройти заново'}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#38BDF8]/35 bg-[#0A162E]/85 px-5 py-3 text-sm font-semibold text-[#E2E8F0] transition-colors hover:border-[#38BDF8] hover:text-[#FFFFFF]"
            >
              <span>Финальный отчёт</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Galaxy progress strip */}
      <section className="space-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <div>
              <span className="text-[#94A3B8]">Исследовано галактики: </span>
              <span className="font-mono font-bold text-[#F8FAFC] tabular-nums">
                {report.completedMissionsCount} / {report.totalMissionsCount} ({galaxyPercent}%)
              </span>
            </div>
            <div>
              <span className="text-[#94A3B8]">Обязательные: </span>
              <span className="font-mono font-bold text-[#38BDF8] tabular-nums">
                {report.requiredScore.percent !== null ? `${report.requiredScore.percent}%` : '—'}
              </span>
            </div>
            <div>
              <span className="text-[#94A3B8]">Дополнительные: </span>
              <span className="font-mono font-bold text-[#A78BFA] tabular-nums">
                {report.bonusScore.percent !== null ? `${report.bonusScore.percent}%` : '—'}
              </span>
            </div>
            <div>
              <span className="text-[#94A3B8]">Уровень: </span>
              <span
                className="font-semibold"
                style={{ color: COMPETENCY_LEVEL_COLORS[report.overallLevel] }}
              >
                {report.overallPercent !== null ? report.overallLevel : 'Не определён'}
              </span>
            </div>
          </div>
          <div className="h-2.5 w-full md:w-52 overflow-hidden rounded-full bg-[#0F1E3A]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] via-[#38BDF8] to-[#F59E0B] transition-all duration-500"
              style={{ width: `${galaxyPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Interactive Solar System Map + Mission Briefing */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="space-panel-elevated rounded-3xl p-3 sm:p-4 lg:col-span-8 overflow-hidden">
          <div className="flex items-center justify-between px-2 pb-2 text-xs text-[#94A3B8]">
            <span>Интерактивная карта экспедиции · выбери планету или станцию</span>
            <span className="hidden sm:inline font-mono tabular-nums text-[#CBD5E1]">
              {report.completedMissionsCount}/8 открыто
            </span>
          </div>

          <div className="relative w-full aspect-[1000/560] rounded-2xl bg-[#040A17]/90 border border-[#38BDF8]/16 overflow-hidden">
            <svg
              viewBox="0 0 1000 560"
              className="h-full w-full select-none"
              role="img"
              aria-label="Космическая карта из 8 миссий AI/ML и Python"
            >
              {/* Subtle cosmic nebula & stars inside the map */}
              <defs>
                <radialGradient id="sys-bg" cx="50%" cy="50%" r="58%">
                  <stop offset="0%" stopColor="#0E2144" stopOpacity="0.65" />
                  <stop offset="55%" stopColor="#061024" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#030711" stopOpacity="1" />
                </radialGradient>
              </defs>
              <rect x="0" y="0" width="1000" height="560" fill="url(#sys-bg)" />

              {[
                [72, 68, 1.4], [144, 190, 1.1], [210, 495, 1.6], [312, 52, 1.2],
                [425, 490, 1.0], [610, 62, 1.5], [760, 88, 1.1], [890, 152, 1.6],
                [934, 412, 1.3], [818, 498, 1.4], [108, 418, 1.2], [685, 514, 1.1],
                [264, 134, 0.9], [520, 46, 1.3], [944, 68, 1.0], [48, 286, 1.5],
              ].map(([cx, cy, r], idx) => (
                <circle key={idx} cx={cx} cy={cy} r={r} fill="#E2E8F0" fillOpacity={0.55} />
              ))}

              {/* Concentric orbital ellipses */}
              {MISSIONS.map((m) => (
                <ellipse
                  key={`orbit-${m.id}`}
                  cx={CENTER_X}
                  cy={CENTER_Y}
                  rx={m.orbitRx * ORBIT_SCALE}
                  ry={m.orbitRy * ORBIT_SCALE}
                  fill="none"
                  stroke={m.id === selectedId ? m.accentHex : '#38BDF8'}
                  strokeOpacity={m.id === selectedId ? 0.45 : 0.16}
                  strokeWidth={m.id === selectedId ? 1.8 : 1}
                  strokeDasharray={m.id === selectedId ? undefined : '4 7'}
                />
              ))}

              {/* Subtle trajectory link from center to selected mission */}
              {(() => {
                const target = getMissionCoords(
                  selectedMission.orbitRx,
                  selectedMission.orbitRy,
                  selectedMission.orbitAngleDeg
                );
                return (
                  <line
                    x1={CENTER_X}
                    y1={CENTER_Y}
                    x2={target.x}
                    y2={target.y}
                    stroke={selectedMission.accentHex}
                    strokeOpacity={0.4}
                    strokeWidth="1.4"
                    strokeDasharray="3 5"
                  />
                );
              })()}

              {/* Central sun core */}
              <foreignObject x={CENTER_X - 52} y={CENTER_Y - 52} width="104" height="104">
                <div className="flex items-center justify-center w-full h-full pointer-events-none">
                  <CoreAiStar size={104} />
                </div>
              </foreignObject>
              <text
                x={CENTER_X}
                y={CENTER_Y + 46}
                textAnchor="middle"
                fill="#FEF08A"
                fontSize="11"
                fontWeight="700"
                className="font-display pointer-events-none"
              >
                Ядро AI/ML
              </text>

              {/* Next recommended rocket marker */}
              <g
                transform={`translate(${recommendedCoords.x + 28}, ${recommendedCoords.y - 34})`}
                className="animate-ship-float pointer-events-none"
              >
                <path
                  d="M0 10L6 0L12 10L6 8Z"
                  fill="#FBBF24"
                  stroke="#040812"
                  strokeWidth="1"
                />
                <circle cx="6" cy="12" r="2.2" fill="#38BDF8" />
              </g>

              {/* 8 clickable planets/stations */}
              {MISSIONS.map((m) => {
                const { x, y } = getMissionCoords(m.orbitRx, m.orbitRy, m.orbitAngleDeg);
                const attempt = missionResults[m.id];
                const isSelected = m.id === selectedId;
                const radius = 32;
                const circumference = 2 * Math.PI * radius;
                const strokeDashoffset = attempt
                  ? circumference * (1 - attempt.percent / 100)
                  : circumference;
                const labelY = y + 50 > 542 ? y - 42 : y + 46;

                return (
                  <g
                    key={m.id}
                    transform={`translate(${x}, ${y})`}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Миссия ${m.number}: ${m.title}${attempt ? `, результат ${attempt.percent}%` : ', не пройдена'}`}
                    onClick={() => setSelectedId(m.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(m.id);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        cx="0"
                        cy="0"
                        r="38"
                        fill={m.accentHex}
                        fillOpacity="0.14"
                        stroke={m.accentHex}
                        strokeWidth="1.6"
                      />
                    )}
                    {/* Completion ring */}
                    <circle
                      cx="0"
                      cy="0"
                      r={radius}
                      fill="none"
                      stroke="#1E3A5F"
                      strokeWidth="3"
                    />
                    {attempt && (
                      <circle
                        cx="0"
                        cy="0"
                        r={radius}
                        fill="none"
                        stroke={attempt.percent >= 75 ? '#34D399' : attempt.percent >= 50 ? '#FBBF24' : '#FB7185'}
                        strokeWidth="3.2"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform="rotate(-90)"
                      />
                    )}

                    <foreignObject x="-28" y="-28" width="56" height="56">
                      <div className="flex items-center justify-center w-full h-full">
                        <MissionPlanet
                          celestialType={m.celestialType}
                          accentHex={m.accentHex}
                          secondaryHex={m.secondaryHex}
                          size={54}
                        />
                      </div>
                    </foreignObject>

                    {/* Number & percent text */}
                    <text
                      x="0"
                      y={labelY - y}
                      textAnchor="middle"
                      fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                      fontSize="11.5"
                      fontWeight={isSelected ? '700' : '600'}
                      className="font-sans"
                    >
                      {m.number}. {m.shortTitle}
                    </text>
                    {attempt && (
                      <text
                        x="0"
                        y={labelY - y + 14}
                        textAnchor="middle"
                        fill={attempt.percent >= 75 ? '#34D399' : attempt.percent >= 50 ? '#FBBF24' : '#FB7185'}
                        fontSize="10.5"
                        fontWeight="700"
                        className="font-mono"
                      >
                        {attempt.percent}%
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected mission briefing card */}
        <aside className="space-panel-elevated rounded-3xl p-5 sm:p-6 lg:col-span-4 space-y-5">
          <div className="flex items-start gap-4">
            <MissionPlanet
              celestialType={selectedMission.celestialType}
              accentHex={selectedMission.accentHex}
              secondaryHex={selectedMission.secondaryHex}
              size={64}
              className="shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#94A3B8]">
                Миссия {selectedMission.number} · {selectedMission.planetName}
              </p>
              <h2 className="font-display text-lg font-bold text-[#F8FAFC] leading-snug mt-0.5">
                {selectedMission.title}
              </h2>
            </div>
          </div>

          <p className="text-sm text-[#CBD5E1] leading-relaxed">
            {selectedMission.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5 text-[#E2E8F0]">
              <Layers className="h-3.5 w-3.5 text-[#38BDF8]" />
              {selectedMission.tasks.length} заданий
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#E2E8F0]">
              <Clock className="h-3.5 w-3.5 text-[#FBBF24]" />
              ~{selectedMission.estimatedMinutes} мин
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#94A3B8]">Темы и навыки</p>
            <ul className="space-y-1 text-xs text-[#CBD5E1]">
              {selectedMission.focusAreas.map((area) => (
                <li key={area} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: selectedMission.accentHex }}
                  />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#94A3B8]">Форматы заданий</p>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              {selectedFormats.map(([fmt, count]) => `${FORMAT_LABELS[fmt]} (${count})`).join(' · ')}
            </p>
          </div>

          {selectedMission.computeNotice && (
            <div className="rounded-xl border border-[#F59E0B]/28 bg-[#F59E0B]/8 p-3 text-xs text-[#FDE68A] leading-relaxed flex items-start gap-2">
              <Cpu className="h-4 w-4 shrink-0 mt-0.5 text-[#FBBF24]" />
              <span>{selectedMission.computeNotice}</span>
            </div>
          )}

          {selectedAttempt && (
            <div className="rounded-xl border border-[#38BDF8]/22 bg-[#061024]/80 p-3.5 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#94A3B8]">Последняя попытка</span>
                <span className="font-mono font-bold text-[#F8FAFC] tabular-nums">
                  {selectedAttempt.percent}% ({selectedAttempt.earnedPoints}/{selectedAttempt.maxPoints})
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#94A3B8]">Уровень</span>
                <span
                  className="font-semibold"
                  style={{ color: COMPETENCY_LEVEL_COLORS[selectedAttempt.level] }}
                >
                  {selectedAttempt.level}
                </span>
              </div>
              {selectedAttempt.levelCapReason && (
                <p className="text-[11px] text-[#FDE68A] pt-1 leading-snug">
                  {selectedAttempt.levelCapReason}
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onStartMission(selectedMission.id)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#38BDF8] px-5 py-3 text-sm font-bold text-[#040812] transition-colors hover:bg-[#7DD3FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
          >
            {selectedAttempt ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            <span>{selectedAttempt ? 'Пройти заново' : 'Начать миссию'}</span>
          </button>
        </aside>
      </section>

      {/* Fast-scan grid of all 8 missions */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
            Все 8 миссий
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Проходить можно в любом порядке — прогресс сохраняется локально в браузере
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MISSIONS.map((m) => {
            const attempt = missionResults[m.id];
            const isSelected = m.id === selectedId;
            return (
              <div
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className={`space-panel rounded-2xl p-4 flex flex-col justify-between gap-3 cursor-pointer transition-colors ${
                  isSelected ? 'border-[#38BDF8]/65 bg-[#0C1C3A]/88' : 'hover:border-[#38BDF8]/40'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <MissionPlanet
                      celestialType={m.celestialType}
                      accentHex={m.accentHex}
                      secondaryHex={m.secondaryHex}
                      size={44}
                    />
                    <span className="font-mono text-xs font-semibold text-[#94A3B8] tabular-nums">
                      {attempt ? (
                        <span
                          className="inline-flex items-center gap-1"
                          style={{ color: attempt.percent >= 75 ? '#34D399' : '#FBBF24' }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {attempt.percent}%
                        </span>
                      ) : (
                        `#${m.number}`
                      )}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#F8FAFC] leading-snug">
                      {m.shortTitle}
                    </h3>
                    <p className="text-xs text-[#94A3B8] mt-1 leading-snug">
                      {m.tasks.length} заданий · ~{m.estimatedMinutes} мин
                      {attempt ? ` · ${attempt.level}` : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartMission(m.id);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8]/30 bg-[#08152D] px-3 py-2 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-[#38BDF8] hover:text-[#FFFFFF]"
                >
                  {attempt ? 'Повторить' : 'Открыть'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Strictly separated competencies preview */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#38BDF8]" />
              <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                Обязательные компетенции ({REQUIRED_COMPETENCIES.length})
              </h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#38BDF8] tabular-nums">
              {report.requiredScore.percent !== null ? `${report.requiredScore.percent}%` : '—'}
            </span>
          </div>

          <ul className="divide-y divide-[#1E3A5F]/60">
            {report.requiredSkills.map((sk) => {
              const st = STATUS_META[sk.status];
              return (
                <li key={sk.descriptor.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <span className="text-[#E2E8F0] font-medium">{sk.descriptor.label}</span>
                  <span className={`font-mono font-semibold whitespace-nowrap tabular-nums ${st.colorClass}`}>
                    {sk.percent !== null ? `${sk.percent}% · ` : ''}
                    {st.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#A78BFA]" />
              <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                Дополнительные преимущества ({BONUS_COMPETENCIES.length})
              </h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#A78BFA] tabular-nums">
              {report.bonusScore.percent !== null ? `${report.bonusScore.percent}%` : '—'}
            </span>
          </div>

          <ul className="divide-y divide-[#1E3A5F]/60">
            {report.bonusSkills.map((sk) => {
              const st = STATUS_META[sk.status];
              return (
                <li key={sk.descriptor.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <span className="text-[#E2E8F0] font-medium">{sk.descriptor.label}</span>
                  <span className={`font-mono font-semibold whitespace-nowrap tabular-nums ${st.colorClass}`}>
                    {sk.percent !== null ? `${sk.percent}% · ` : ''}
                    {st.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Honest compute note */}
      <section className="space-panel rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs text-[#CBD5E1] leading-relaxed">
        <Cpu className="h-4 w-4 text-[#FBBF24] shrink-0 mt-0.5" />
        <p>
          Важно о вычислениях: тяжёлое обучение ASR, RL/PPO/GRPO и запуск GPU-инференса
          (vLLM, SGLang) <strong className="text-[#F8FAFC]">не выполняются на Vercel</strong>.
          Здесь они проверяются как инженерные знания, анализ кода и архитектурные кейсы —
          реальный запуск проводится на отдельном GPU-кластере или сервере.
        </p>
      </section>

      {/* Bridge to preserved classic modules */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={onOpenClassicQuiz}
          className="space-panel rounded-2xl p-5 text-left transition-colors hover:border-[#38BDF8]/55 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <SpaceIcon name="planet" size={26} />
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
            Классический тест ({LEVELS_META.length} орбит)
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Все {QUESTIONS.length} вопросов сохранены: ML, SQL, Spark, Python, Git и разборы ответов.
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenCourses}
          className="space-panel rounded-2xl p-5 text-left transition-colors hover:border-[#38BDF8]/55 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <SpaceIcon name="astronaut" size={26} />
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
            13 мини-курсов DS/ML
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            65 уроков: Python, SQL, A/B-тесты, статистика, Superset, n8n, Google Sheets и Git.
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenInterview}
          className="space-panel rounded-2xl p-5 text-left transition-colors hover:border-[#38BDF8]/55 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <SpaceIcon name="helmet" size={26} />
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
            Штаб интервью и словарик
          </h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Разбор 58 терминов с пояснениями в скобках, проекты ML1–ML5, SQL-тренажёр и STAR.
          </p>
        </button>
      </section>
    </div>
  );
};
