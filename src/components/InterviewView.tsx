import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Code2,
  Copy,
  Eye,
  Lightbulb,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Theater,
} from 'lucide-react';
import {
  CANDIDATE_QUESTIONS,
  DEEP_EXPERIENCE_ANSWERS,
  INTERVIEW_CHECKLIST,
  INTERVIEW_PITCH,
  INTERVIEW_RULES,
  MOCK_DECKS,
  QUICK_QA_BLOCKS,
  SEVEN_DAY_PLAN,
  STAR_QUESTIONS,
} from '../data/interviewScript';
import { PANDAS_TASKS, SQL_TASKS, TRAINER_SCHEMAS } from '../data/sqlPandasTrainer';
import { SavedProgress } from '../types/game';
import { SpaceIcon } from './SpaceIcons';

type InterviewTab = 'script' | 'trainer' | 'star' | 'mock' | 'checklist';
type TrainerMode = 'sql' | 'pandas';
type SqlCategory = 'Все' | 'JOIN' | 'Агрегации' | 'Подзапросы и CTE' | 'Оконные функции' | 'Бизнес-кейсы';
type MockRating = 'confident' | 'review' | 'no_exp';

interface InterviewViewProps {
  progress: SavedProgress;
  onToggleChecklistItem: (itemId: string) => void;
  onTogglePlanDay: (day: number) => void;
  onSetMockRating: (questionId: string, rating: MockRating) => void;
  onStartInterviewQuiz: () => void;
}

const SQL_CATEGORIES: SqlCategory[] = [
  'Все',
  'JOIN',
  'Агрегации',
  'Подзапросы и CTE',
  'Оконные функции',
  'Бизнес-кейсы',
];

const MOCK_SECONDS = 90;

export const InterviewView: React.FC<InterviewViewProps> = ({
  progress,
  onToggleChecklistItem,
  onTogglePlanDay,
  onSetMockRating,
  onStartInterviewQuiz,
}) => {
  const [activeTab, setActiveTab] = useState<InterviewTab>('script');

  // Trainer state
  const [trainerMode, setTrainerMode] = useState<TrainerMode>('sql');
  const [sqlCat, setSqlCat] = useState<SqlCategory>('Все');
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // STAR state
  const [openStarId, setOpenStarId] = useState<string | null>('star_1');

  // Mock interview state
  const [mockDeckId, setMockDeckId] = useState<string>(MOCK_DECKS[0].id);
  const [mockIndex, setMockIndex] = useState<number>(0);
  const [mockRunning, setMockRunning] = useState<boolean>(false);
  const [mockSecondsLeft, setMockSecondsLeft] = useState<number>(MOCK_SECONDS);
  const [mockNotes, setMockNotes] = useState<Record<string, string>>({});
  const [showRefAnswer, setShowRefAnswer] = useState<boolean>(false);
  const [mockFinished, setMockFinished] = useState<boolean>(false);

  const checklistSet = useMemo(
    () => new Set(progress.interviewChecklistIds ?? []),
    [progress.interviewChecklistIds]
  );
  const planDaySet = useMemo(
    () => new Set(progress.interviewPlanDays ?? []),
    [progress.interviewPlanDays]
  );

  const totalChecklistItems = useMemo(
    () => INTERVIEW_CHECKLIST.reduce((sum, g) => sum + g.items.length, 0),
    []
  );
  const checkedCount = useMemo(() => {
    let count = 0;
    for (const group of INTERVIEW_CHECKLIST) {
      for (const item of group.items) {
        if (checklistSet.has(item.id)) count += 1;
      }
    }
    return count;
  }, [checklistSet]);
  const readinessPct =
    totalChecklistItems > 0 ? Math.round((checkedCount / totalChecklistItems) * 100) : 0;

  const filteredSqlTasks = useMemo(() => {
    if (sqlCat === 'Все') return SQL_TASKS;
    return SQL_TASKS.filter((t) => t.category === sqlCat);
  }, [sqlCat]);

  const activeMockDeck = useMemo(
    () => MOCK_DECKS.find((d) => d.id === mockDeckId) ?? MOCK_DECKS[0],
    [mockDeckId]
  );
  const activeMockQ = activeMockDeck.questions[mockIndex] ?? activeMockDeck.questions[0];

  useEffect(() => {
    if (activeTab !== 'mock' || !mockRunning || mockFinished) return;
    const timer = window.setInterval(() => {
      setMockSecondsLeft((prev) => {
        if (prev <= 1) {
          setMockRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTab, mockRunning, mockFinished]);

  const toggleRecord = (
    setter: React.Dispatch<React.SetStateAction<Record<string, boolean>>>,
    id: string
  ) => {
    setter((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const switchMockDeck = (deckId: string) => {
    setMockDeckId(deckId);
    setMockIndex(0);
    setMockRunning(false);
    setMockSecondsLeft(MOCK_SECONDS);
    setShowRefAnswer(false);
    setMockFinished(false);
  };

  const goMockIndex = (idx: number) => {
    setMockIndex(idx);
    setMockRunning(false);
    setMockSecondsLeft(MOCK_SECONDS);
    setShowRefAnswer(false);
  };

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 animate-mission-enter">
      {/* Header Banner */}
      <section className="rounded-3xl space-panel-elevated p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#FBBF24]">
              <SpaceIcon name="helmet" size={22} />
              <span>Подготовка к собеседованию DS / ML · Театр → Данные → ML</span>
            </div>
            <h1 className="mt-2.5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC] leading-tight">
              Штаб подготовки к интервью
            </h1>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              Сценарий ответов блоками, 3 честных режиссёрских ответа «нет опыта», тренажёр на 30
              SQL- и 10 Pandas-задач, 20 STAR-шаблонов, Mock-интервью с таймером и план на 7 дней.
            </p>
          </div>

          <div className="flex flex-col gap-3 shrink-0 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={onStartInterviewQuiz}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold text-[#040812] whitespace-nowrap transition-colors hover:bg-[#FBBF24]"
            >
              <SpaceIcon name="rocket" size={20} />
              <span>Тест: Уровень 13 (30 вопр.)</span>
            </button>
            <div className="rounded-xl border border-[#38BDF8]/25 bg-[#040916]/80 px-4 py-2 text-center text-xs text-[#CBD5E1] tabular-nums">
              Готовность по чек-листу:{' '}
              <strong className="font-mono text-[#2DD4BF]">{readinessPct}%</strong> ({checkedCount}/
              {totalChecklistItems})
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#1E3A5F]/65 pt-5">
          {[
            { id: 'script' as InterviewTab, label: 'Сценарий ответов' },
            { id: 'trainer' as InterviewTab, label: 'SQL (30) и Pandas (10)' },
            { id: 'star' as InterviewTab, label: 'STAR (20)' },
            { id: 'mock' as InterviewTab, label: 'Mock-интервью' },
            { id: 'checklist' as InterviewTab, label: 'Чек-лист и 7 дней' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#38BDF8] text-[#040812]'
                    : 'border border-[#1E3A5F] bg-[#060F21] text-[#CBD5E1] hover:border-[#38BDF8]/60 hover:text-[#F8FAFC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: Script */}
      {activeTab === 'script' && (
        <div className="mt-7 space-y-6">
          {/* Block 1: Pitch */}
          <section className="rounded-3xl border border-[#F59E0B]/35 bg-[#09142A]/90 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                <Theater className="h-4 w-4" />
                <span>Блок 1 · Самопрезентация ({INTERVIEW_PITCH.duration})</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#7DD3FC]">
                {INTERVIEW_PITCH.pillars.map((p, i) => (
                  <React.Fragment key={p}>
                    <span>{p}</span>
                    {i < INTERVIEW_PITCH.pillars.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-[#F59E0B]" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#F8FAFC]">
              {INTERVIEW_PITCH.text}
            </p>
            <div className="mt-4 rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/[0.07] px-4 py-3 text-xs sm:text-sm text-[#FEF3C7]">
              <strong>Запомни:</strong> {INTERVIEW_PITCH.reminder}
            </div>
          </section>

          {/* 3 Deep Honest/Director Answers */}
          <section>
            <div className="mb-4 flex items-center gap-2.5">
              <SpaceIcon name="star" size={24} />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
                Три сложных вопроса «Нет опыта» (с режиссёрским акцентом)
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {DEEP_EXPERIENCE_ANSWERS.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl space-panel p-5 sm:p-6 border border-[#38BDF8]/25"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                    {item.tag}
                  </div>
                  <h3 className="mt-1.5 font-display text-sm sm:text-base font-bold text-[#F8FAFC] leading-snug">
                    {item.question}
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#E2E8F0]">
                    {item.answer}
                  </p>
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#2DD4BF]/25 bg-[#2DD4BF]/[0.07] p-3 text-xs sm:text-sm text-[#CCFBF1]">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
                    <span>{item.directorTip}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Block 2: Quick QA */}
          <section>
            <div className="mb-4 flex items-center gap-2.5">
              <MessageSquare className="h-5 w-5 text-[#38BDF8]" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
                Блок 2 · Короткие ответы на частые вопросы ({QUICK_QA_BLOCKS.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {QUICK_QA_BLOCKS.map((item) => (
                <div key={item.id} className="rounded-2xl space-panel p-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                    {item.topic}
                  </div>
                  <h3 className="mt-1 font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
                    {item.question}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Block 3 & Block 4 */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <section className="rounded-2xl space-panel p-5 sm:p-6">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#22D3EE]">
                Блок 3 · Вопросы, которые задаёшь ты
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#E2E8F0]">
                {CANDIDATE_QUESTIONS.map((q, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#22D3EE] mt-0.5">
                      {i + 1}.
                    </span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl space-panel p-5 sm:p-6">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#FBBF24]">
                Блок 4 · Правила поведения на интервью
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#E2E8F0]">
                {INTERVIEW_RULES.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: SQL (30) & Pandas (10) Trainer */}
      {activeTab === 'trainer' && (
        <div className="mt-7 space-y-6">
          {/* Switcher & Schemas */}
          <section className="rounded-2xl space-panel p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTrainerMode('sql')}
                  className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                    trainerMode === 'sql'
                      ? 'bg-[#22D3EE] text-[#040812]'
                      : 'border border-[#1E3A5F] bg-[#040916] text-[#CBD5E1] hover:border-[#22D3EE]'
                  }`}
                >
                  SQL-тренажёр (30)
                </button>
                <button
                  type="button"
                  onClick={() => setTrainerMode('pandas')}
                  className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                    trainerMode === 'pandas'
                      ? 'bg-[#F59E0B] text-[#040812]'
                      : 'border border-[#1E3A5F] bg-[#040916] text-[#CBD5E1] hover:border-[#F59E0B]'
                  }`}
                >
                  Pandas-практика (10)
                </button>
              </div>
              <span className="text-xs text-[#94A3B8]">
                Сначала продумай решение сам — потом открой подсказку или ответ.
              </span>
            </div>

            {trainerMode === 'sql' && (
              <>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#1E3A5F]/60 pt-4">
                  {TRAINER_SCHEMAS.map((tbl) => (
                    <div
                      key={tbl.name}
                      className="rounded-xl border border-[#38BDF8]/20 bg-[#030712] p-3"
                    >
                      <div className="font-mono text-xs font-bold text-[#38BDF8]">{tbl.name}</div>
                      <div className="mt-1 font-mono text-[11px] leading-snug text-[#94A3B8]">
                        {tbl.columns}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {SQL_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSqlCat(cat)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        sqlCat === cat
                          ? 'bg-[#38BDF8] text-[#040812]'
                          : 'border border-[#1E3A5F] bg-[#060F21] text-[#CBD5E1] hover:border-[#38BDF8]/60'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Task List */}
          <div className="space-y-4">
            {trainerMode === 'sql'
              ? filteredSqlTasks.map((task) => {
                  const showHint = !!openHints[task.id];
                  const showSol = !!openSolutions[task.id];
                  return (
                    <article key={task.id} className="rounded-2xl space-panel p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-[#38BDF8] tabular-nums">
                          Задача #{task.order} · {task.category}
                        </span>
                        <span className="font-semibold text-[#FBBF24]">{task.difficulty}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-bold text-[#F8FAFC]">
                        {task.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">{task.prompt}</p>

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleRecord(setOpenHints, task.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/35 bg-[#0A162E] px-3 py-1.5 text-xs font-semibold text-[#FDE68A] hover:border-[#F59E0B]"
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>{showHint ? 'Скрыть подсказку' : 'Подсказка'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleRecord(setOpenSolutions, task.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#22D3EE]/40 bg-[#081A33] px-3 py-1.5 text-xs font-semibold text-[#7DD3FC] hover:border-[#22D3EE]"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          <span>{showSol ? 'Скрыть решение' : 'Показать SQL-решение'}</span>
                        </button>
                      </div>

                      {showHint && (
                        <div className="mt-3 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/[0.07] p-3 text-xs sm:text-sm text-[#FEF3C7]">
                          {task.hint}
                        </div>
                      )}

                      {showSol && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-[#38BDF8]/30 bg-[#030712]">
                          <div className="flex items-center justify-between border-b border-[#1E3A5F]/70 bg-[#081226] px-3.5 py-2 text-xs text-[#7DD3FC]">
                            <span className="font-mono font-semibold">PostgreSQL</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(task.id, task.solution)}
                              className="inline-flex items-center gap-1 rounded border border-[#38BDF8]/30 px-2 py-0.5 text-[11px] text-[#CBD5E1] hover:text-[#F8FAFC]"
                            >
                              {copiedId === task.id ? (
                                <>
                                  <Check className="h-3 w-3 text-[#2DD4BF]" />
                                  <span className="text-[#2DD4BF]">Скопировано</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Копировать</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[#E2E8F0]">
                            <code>{task.solution}</code>
                          </pre>
                          <div className="border-t border-[#1E3A5F]/60 bg-[#061224] px-3.5 py-2.5 text-xs leading-relaxed text-[#CBD5E1]">
                            <strong className="text-[#2DD4BF]">Разбор:</strong> {task.explanation}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })
              : PANDAS_TASKS.map((task) => {
                  const showHint = !!openHints[task.id];
                  const showSol = !!openSolutions[task.id];
                  return (
                    <article key={task.id} className="rounded-2xl space-panel p-5">
                      <div className="font-mono text-xs font-bold text-[#FBBF24] tabular-nums">
                        Pandas #{task.order}
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-[#F8FAFC]">
                        {task.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">{task.prompt}</p>

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleRecord(setOpenHints, task.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/35 bg-[#0A162E] px-3 py-1.5 text-xs font-semibold text-[#FDE68A] hover:border-[#F59E0B]"
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>{showHint ? 'Скрыть подсказку' : 'Подсказка'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleRecord(setOpenSolutions, task.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#22D3EE]/40 bg-[#081A33] px-3 py-1.5 text-xs font-semibold text-[#7DD3FC] hover:border-[#22D3EE]"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          <span>{showSol ? 'Скрыть код' : 'Показать решение Python'}</span>
                        </button>
                      </div>

                      {showHint && (
                        <div className="mt-3 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/[0.07] p-3 text-xs sm:text-sm text-[#FEF3C7]">
                          {task.hint}
                        </div>
                      )}

                      {showSol && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-[#38BDF8]/30 bg-[#030712]">
                          <div className="flex items-center justify-between border-b border-[#1E3A5F]/70 bg-[#081226] px-3.5 py-2 text-xs text-[#7DD3FC]">
                            <span className="font-mono font-semibold">Python / pandas</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(task.id, task.solution)}
                              className="inline-flex items-center gap-1 rounded border border-[#38BDF8]/30 px-2 py-0.5 text-[11px] text-[#CBD5E1] hover:text-[#F8FAFC]"
                            >
                              {copiedId === task.id ? (
                                <>
                                  <Check className="h-3 w-3 text-[#2DD4BF]" />
                                  <span className="text-[#2DD4BF]">Скопировано</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Копировать</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[#E2E8F0]">
                            <code>{task.solution}</code>
                          </pre>
                          <div className="border-t border-[#1E3A5F]/60 bg-[#061224] px-3.5 py-2.5 text-xs leading-relaxed text-[#CBD5E1]">
                            <strong className="text-[#2DD4BF]">Разбор:</strong> {task.explanation}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
          </div>
        </div>
      )}

      {/* TAB 3: 20 STAR Behavioral Questions */}
      {activeTab === 'star' && (
        <div className="mt-7 space-y-3">
          {STAR_QUESTIONS.map((item, idx) => {
            const isOpen = openStarId === item.id;
            return (
              <div key={item.id} className="rounded-2xl space-panel overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenStarId(isOpen ? null : item.id)}
                  className="flex w-full items-start justify-between gap-4 p-5 text-left transition-colors hover:bg-[#0B1C3A]/60"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#A78BFA]">
                      #{idx + 1} · {item.category}
                    </div>
                    <div className="mt-1 font-display text-sm sm:text-base font-bold text-[#F8FAFC] leading-snug">
                      {item.question}
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="mt-1 h-5 w-5 shrink-0 text-[#38BDF8]" />
                  ) : (
                    <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-[#94A3B8]" />
                  )}
                </button>

                {isOpen && (
                  <div className="grid grid-cols-1 gap-3 border-t border-[#1E3A5F]/60 bg-[#050C1C]/80 p-5 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#38BDF8]/20 bg-[#08152E]/80 p-3.5">
                      <div className="text-xs font-bold text-[#38BDF8]">S · Ситуация</div>
                      <p className="mt-1 text-sm leading-relaxed text-[#E2E8F0]">{item.s}</p>
                    </div>
                    <div className="rounded-xl border border-[#F59E0B]/20 bg-[#1B1722]/70 p-3.5">
                      <div className="text-xs font-bold text-[#FBBF24]">T · Задача</div>
                      <p className="mt-1 text-sm leading-relaxed text-[#E2E8F0]">{item.t}</p>
                    </div>
                    <div className="rounded-xl border border-[#22D3EE]/20 bg-[#071D2D]/70 p-3.5">
                      <div className="text-xs font-bold text-[#22D3EE]">A · Действие</div>
                      <p className="mt-1 text-sm leading-relaxed text-[#E2E8F0]">{item.a}</p>
                    </div>
                    <div className="rounded-xl border border-[#2DD4BF]/25 bg-[#072627]/70 p-3.5">
                      <div className="text-xs font-bold text-[#2DD4BF]">R · Результат</div>
                      <p className="mt-1 text-sm leading-relaxed text-[#E2E8F0]">{item.r}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: Mock Interview Simulator */}
      {activeTab === 'mock' && (
        <div className="mt-7 space-y-5">
          {/* Deck Selector */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {MOCK_DECKS.map((deck) => {
              const active = deck.id === mockDeckId;
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => switchMockDeck(deck.id)}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[#F59E0B] bg-[#10203E]/95'
                      : 'space-panel hover:border-[#38BDF8]/60'
                  }`}
                >
                  <div className="font-display text-sm font-bold text-[#F8FAFC]">{deck.title}</div>
                  <div className="mt-1 text-xs text-[#94A3B8] leading-snug">{deck.subtitle}</div>
                </button>
              );
            })}
          </div>

          {!mockFinished ? (
            <section className="rounded-3xl space-panel-elevated p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3A5F]/65 pb-4">
                <div className="text-xs font-semibold text-[#38BDF8] tabular-nums">
                  Вопрос {mockIndex + 1} из {activeMockDeck.questions.length} · {activeMockQ.topic}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums ${
                      mockSecondsLeft <= 15 ? 'text-[#FB7185]' : 'text-[#FBBF24]'
                    }`}
                  >
                    <Clock className="h-4 w-4" />
                    {formatSec(mockSecondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMockRunning((r) => !r)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8]/40 bg-[#08152E] px-2.5 py-1.5 text-xs font-semibold text-[#E0F2FE]"
                  >
                    {mockRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{mockRunning ? 'Пауза' : 'Таймер'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMockRunning(false);
                      setMockSecondsLeft(MOCK_SECONDS);
                    }}
                    className="inline-flex items-center justify-center rounded-lg border border-[#1E3A5F] bg-[#060F21] p-1.5 text-[#CBD5E1] hover:text-[#F8FAFC]"
                    aria-label="Сбросить таймер"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <h2 className="mt-5 font-display text-lg sm:text-2xl font-bold text-[#F8FAFC] leading-snug">
                {activeMockQ.question}
              </h2>

              <label className="mt-5 block">
                <span className="text-xs font-semibold text-[#94A3B8]">
                  Тезисы твоего ответа (говори вслух, можно записать ключевые опоры):
                </span>
                <textarea
                  rows={3}
                  value={mockNotes[activeMockQ.id] ?? ''}
                  onChange={(e) =>
                    setMockNotes((prev) => ({ ...prev, [activeMockQ.id]: e.target.value }))
                  }
                  placeholder="Напиши 2–3 тезиса или проговори ответ вслух за 60–90 секунд..."
                  className="mt-2 w-full rounded-xl border border-[#1E3A5F] bg-[#040916] p-3 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                />
              </label>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowRefAnswer((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#22D3EE]/45 bg-[#071A30] px-4 py-2 text-xs sm:text-sm font-bold text-[#7DD3FC] hover:border-[#22D3EE]"
                >
                  <Eye className="h-4 w-4" />
                  <span>{showRefAnswer ? 'Скрыть эталонный ответ' : 'Показать эталонный ответ'}</span>
                </button>
              </div>

              {showRefAnswer && (
                <div className="mt-4 rounded-2xl border border-[#2DD4BF]/35 bg-[#062024]/80 p-4 sm:p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#2DD4BF]">
                    Эталонный ответ
                  </div>
                  <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#E6FFFA]">
                    {activeMockQ.referenceAnswer}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#99F6E4]">
                    {activeMockQ.keyPoints.map((kp) => (
                      <span
                        key={kp}
                        className="rounded-lg border border-[#2DD4BF]/30 bg-[#042F2E]/60 px-2.5 py-1"
                      >
                        {kp}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Self-rating */}
              <div className="mt-6 border-t border-[#1E3A5F]/65 pt-5">
                <div className="text-xs font-semibold text-[#94A3B8]">
                  Оцени свой ответ (сохраняется автоматически):
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {[
                    { id: 'confident' as MockRating, label: 'Уверенно', activeCls: 'border-[#2DD4BF] bg-[#2DD4BF]/20 text-[#99F6E4]' },
                    { id: 'review' as MockRating, label: 'Нужно подтянуть', activeCls: 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#FEF3C7]' },
                    { id: 'no_exp' as MockRating, label: 'Нет опыта — выучить', activeCls: 'border-[#FB7185] bg-[#FB7185]/20 text-[#FFE4E6]' },
                  ].map((r) => {
                    const isPicked = progress.mockRatings?.[activeMockQ.id] === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => onSetMockRating(activeMockQ.id, r.id)}
                        className={`rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                          isPicked
                            ? r.activeCls
                            : 'border-[#1E3A5F] bg-[#060F21] text-[#CBD5E1] hover:border-[#38BDF8]'
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={mockIndex === 0}
                  onClick={() => goMockIndex(Math.max(0, mockIndex - 1))}
                  className="rounded-xl border border-[#1E3A5F] bg-[#060F21] px-4 py-2.5 text-sm font-semibold text-[#CBD5E1] disabled:opacity-40"
                >
                  Назад
                </button>
                {mockIndex + 1 < activeMockDeck.questions.length ? (
                  <button
                    type="button"
                    onClick={() => goMockIndex(mockIndex + 1)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#040812] hover:bg-[#FBBF24]"
                  >
                    <span>Следующий вопрос</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMockRunning(false);
                      setMockFinished(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2DD4BF] px-5 py-2.5 text-sm font-bold text-[#040812] hover:bg-[#5EEAD4]"
                  >
                    <Check className="h-4 w-4" />
                    <span>Итоги симуляции</span>
                  </button>
                )}
              </div>
            </section>
          ) : (
            <section className="rounded-3xl space-panel-elevated p-6 sm:p-8">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">
                Итоги прогона «{activeMockDeck.title}»
              </h2>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                {(['confident', 'review', 'no_exp'] as MockRating[]).map((key) => {
                  const count = activeMockDeck.questions.filter(
                    (q) => progress.mockRatings?.[q.id] === key
                  ).length;
                  const meta =
                    key === 'confident'
                      ? { label: 'Уверенно', color: '#2DD4BF' }
                      : key === 'review'
                        ? { label: 'Подтянуть', color: '#FBBF24' }
                        : { label: 'Выучить', color: '#FB7185' };
                  return (
                    <div key={key} className="rounded-2xl border border-[#1E3A5F] bg-[#040916]/80 p-4">
                      <div
                        className="font-mono text-2xl font-bold tabular-nums"
                        style={{ color: meta.color }}
                      >
                        {count}
                      </div>
                      <div className="mt-1 text-xs text-[#CBD5E1]">{meta.label}</div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 space-y-2">
                {activeMockDeck.questions.map((q, i) => {
                  const r = progress.mockRatings?.[q.id];
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setMockFinished(false);
                        goMockIndex(i);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#1E3A5F] bg-[#060F21] px-4 py-2.5 text-left text-xs sm:text-sm hover:border-[#38BDF8]"
                    >
                      <span className="truncate text-[#E2E8F0]">
                        {i + 1}. {q.topic}: {q.question}
                      </span>
                      <span className="shrink-0 font-semibold text-[#94A3B8]">
                        {r === 'confident' ? 'Уверенно' : r === 'review' ? 'Подтянуть' : r === 'no_exp' ? 'Выучить' : 'Не оценено'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMockFinished(false);
                  goMockIndex(0);
                }}
                className="mt-6 rounded-xl bg-[#38BDF8] px-5 py-2.5 text-sm font-bold text-[#040812]"
              >
                Пройти ещё раз
              </button>
            </section>
          )}
        </div>
      )}

      {/* TAB 5: Checklist & 7-Day Plan */}
      {activeTab === 'checklist' && (
        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Checklist */}
          <section className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl space-panel p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                  Чек-лист «Готов к интервью»
                </h2>
                <span className="font-mono text-sm font-bold text-[#2DD4BF] tabular-nums">
                  {checkedCount} / {totalChecklistItems} ({readinessPct}%)
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#040916]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#2DD4BF] transition-all duration-300"
                  style={{ width: `${readinessPct}%` }}
                />
              </div>
            </div>

            {INTERVIEW_CHECKLIST.map((group) => (
              <div key={group.id} className="rounded-2xl space-panel p-5">
                <h3 className="font-display text-sm sm:text-base font-bold text-[#38BDF8]">
                  {group.title}
                </h3>
                <div className="mt-3 space-y-2">
                  {group.items.map((item) => {
                    const checked = checklistSet.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onToggleChecklistItem(item.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${
                          checked
                            ? 'border-[#2DD4BF]/50 bg-[#0A292C]/55 text-[#CCFBF1]'
                            : 'border-[#1E3A5F] bg-[#060E21]/75 text-[#E2E8F0] hover:border-[#38BDF8]/60'
                        }`}
                      >
                        {checked ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                        )}
                        <span className={checked ? 'line-through opacity-90' : ''}>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>

          {/* 7-Day Plan */}
          <aside className="lg:col-span-5">
            <div className="rounded-2xl space-panel p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[#FBBF24]">
                <Calendar className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">План на 7 дней</h2>
              </div>
              <p className="mt-1.5 text-xs text-[#94A3B8]">
                Отмечай выполненные дни — прогресс сохраняется в браузере.
              </p>

              <div className="mt-4 space-y-3">
                {SEVEN_DAY_PLAN.map((item) => {
                  const done = planDaySet.has(item.day);
                  return (
                    <button
                      key={item.day}
                      type="button"
                      onClick={() => onTogglePlanDay(item.day)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                        done
                          ? 'border-[#2DD4BF]/50 bg-[#0A292C]/55'
                          : 'border-[#1E3A5F] bg-[#060E21]/80 hover:border-[#F59E0B]/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                          done ? 'bg-[#2DD4BF] text-[#040812]' : 'bg-[#0D2142] text-[#FBBF24]'
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : item.day}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#38BDF8]">{item.focus}</div>
                        <div className="mt-0.5 font-display text-sm font-bold text-[#F8FAFC]">
                          День {item.day}: {item.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">{item.tasks}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
