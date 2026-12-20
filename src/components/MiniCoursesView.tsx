import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Copy,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { MINI_COURSES, TOTAL_LESSONS_COUNT } from '../data/courses';
import { CourseCategory, MiniCourse, SavedProgress } from '../types/game';
import { SpaceIcon } from './SpaceIcons';

interface MiniCoursesViewProps {
  progress: SavedProgress;
  onToggleLessonComplete: (lessonId: string, forceComplete?: boolean) => void;
}

type CategoryFilter = 'all' | CourseCategory;

export const MiniCoursesView: React.FC<MiniCoursesViewProps> = ({
  progress,
  onToggleLessonComplete,
}) => {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const completedSet = useMemo(
    () => new Set(progress.completedLessonIds ?? []),
    [progress.completedLessonIds]
  );

  const dsMlCount = useMemo(
    () => MINI_COURSES.filter((c) => c.category === 'ds_ml').length,
    []
  );
  const toolsCount = useMemo(
    () => MINI_COURSES.filter((c) => c.category === 'tools').length,
    []
  );
  const interviewCount = useMemo(
    () => MINI_COURSES.filter((c) => c.category === 'interview').length,
    []
  );

  const filteredCourses = useMemo(() => {
    if (filter === 'all') return MINI_COURSES;
    return MINI_COURSES.filter((course) => course.category === filter);
  }, [filter]);

  const activeCourse: MiniCourse | undefined = useMemo(
    () => MINI_COURSES.find((c) => c.id === activeCourseId),
    [activeCourseId]
  );

  const totalCompletedCount = useMemo(() => {
    let count = 0;
    for (const course of MINI_COURSES) {
      for (const lesson of course.lessons) {
        if (completedSet.has(lesson.id)) count += 1;
      }
    }
    return count;
  }, [completedSet]);

  const overallPercent =
    TOTAL_LESSONS_COUNT > 0
      ? Math.round((totalCompletedCount / TOTAL_LESSONS_COUNT) * 100)
      : 0;

  const openCourse = (course: MiniCourse, lessonIndex = 0) => {
    setActiveCourseId(course.id);
    setActiveLessonIndex(lessonIndex);
    setSelectedQuizOption(null);
    setCopiedCode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectLesson = (index: number) => {
    setActiveLessonIndex(index);
    setSelectedQuizOption(null);
    setCopiedCode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeCourse = () => {
    setActiveCourseId(null);
    setSelectedQuizOption(null);
    setCopiedCode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  // Interactive Course Reader Mode
  if (activeCourse) {
    const lesson = activeCourse.lessons[activeLessonIndex] ?? activeCourse.lessons[0];
    const isLessonDone = completedSet.has(lesson.id);
    const courseCompletedCount = activeCourse.lessons.filter((l) =>
      completedSet.has(l.id)
    ).length;
    const coursePercent = Math.round(
      (courseCompletedCount / activeCourse.lessons.length) * 100
    );
    const hasPrev = activeLessonIndex > 0;
    const hasNext = activeLessonIndex < activeCourse.lessons.length - 1;
    const isQuizAnswered = selectedQuizOption !== null;
    const isQuizCorrect = selectedQuizOption === lesson.checkCorrectIndex;

    const handleQuizSelect = (idx: number) => {
      setSelectedQuizOption(idx);
      if (idx === lesson.checkCorrectIndex && !isLessonDone) {
        onToggleLessonComplete(lesson.id, true);
      }
    };

    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 animate-mission-enter">
        {/* Back link & course progress header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={closeCourse}
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#7DD3FC] transition-colors hover:text-[#F8FAFC]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Ко всем мини-курсам</span>
          </button>

          <div className="flex items-center gap-3 text-xs text-[#CBD5E1] tabular-nums">
            <span>
              Пройдено в курсе:{' '}
              <strong className="text-[#2DD4BF]">
                {courseCompletedCount} / {activeCourse.lessons.length}
              </strong>
            </span>
            <span className="font-mono font-bold text-[#38BDF8]">{coursePercent}%</span>
          </div>
        </div>

        {/* Course Banner */}
        <section className="mt-4 rounded-3xl space-panel-elevated p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4 min-w-0">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#040812]/70"
                style={{ boxShadow: `0 0 24px ${activeCourse.accentHex}22` }}
              >
                <SpaceIcon name={activeCourse.icon} size={36} />
              </div>
              <div className="min-w-0">
                <div
                  className="text-xs font-semibold"
                  style={{ color: activeCourse.accentHex }}
                >
                  {activeCourse.categoryLabel} · {activeCourse.levelLabel}
                </div>
                <h1 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#F8FAFC] leading-snug">
                  {activeCourse.title}
                </h1>
                <p className="mt-1 text-sm text-[#CBD5E1]">{activeCourse.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#94A3B8] shrink-0 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>~{activeCourse.estimatedMinutes} мин</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>{activeCourse.lessons.length} уроков</span>
              </span>
            </div>
          </div>

          {/* Progress track */}
          <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#040916] border border-[#1E3A5F]/70">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${coursePercent}%`,
                backgroundColor: activeCourse.accentHex,
              }}
            />
          </div>
        </section>

        {/* 2-Column Reader Layout */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Lesson List */}
          <aside className="lg:col-span-4 rounded-2xl space-panel p-4">
            <div className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Программа курса
            </div>
            <div className="flex flex-col gap-2">
              {activeCourse.lessons.map((item, idx) => {
                const done = completedSet.has(item.id);
                const isActive = idx === activeLessonIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectLesson(idx)}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all duration-150 ${
                      isActive
                        ? 'border-[#38BDF8] bg-[#0D2142]/95'
                        : 'border-transparent bg-[#060E21]/70 hover:border-[#38BDF8]/40'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {done ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-[#2DD4BF]" />
                      ) : (
                        <Circle
                          className={`h-4.5 w-4.5 ${
                            isActive ? 'text-[#38BDF8]' : 'text-[#475569]'
                          }`}
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                        <span
                          className={
                            isActive ? 'font-bold text-[#38BDF8]' : 'text-[#94A3B8]'
                          }
                        >
                          Урок {item.order}
                        </span>
                        <span className="text-[#64748B]">{item.durationMinutes} мин</span>
                      </div>
                      <div
                        className={`mt-0.5 text-sm leading-snug ${
                          isActive
                            ? 'font-semibold text-[#F8FAFC]'
                            : 'font-medium text-[#CBD5E1]'
                        }`}
                      >
                        {item.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right: Active Lesson Content */}
          <article className="lg:col-span-8 flex flex-col gap-5">
            <div className="rounded-3xl space-panel-elevated p-5 sm:p-8">
              {/* Lesson Header */}
              <div className="flex flex-col gap-3 border-b border-[#1E3A5F]/70 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#38BDF8] tabular-nums">
                    <span>
                      Урок {lesson.order} из {activeCourse.lessons.length}
                    </span>
                    <span className="text-[#475569]">·</span>
                    <span className="text-[#94A3B8]">{lesson.durationMinutes} мин чтения</span>
                  </div>
                  <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#F8FAFC] leading-snug">
                    {lesson.title}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
                    {lesson.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleLessonComplete(lesson.id)}
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    isLessonDone
                      ? 'border-[#2DD4BF]/60 bg-[#2DD4BF]/15 text-[#2DD4BF] hover:bg-[#2DD4BF]/25'
                      : 'border-[#38BDF8]/40 bg-[#08152E] text-[#E0F2FE] hover:border-[#38BDF8]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{isLessonDone ? 'Пройдено' : 'Отметить пройденным'}</span>
                </button>
              </div>

              {/* Theory Points */}
              <section className="mt-6">
                <h3 className="flex items-center gap-2 font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
                  <BookOpen className="h-4 w-4 text-[#38BDF8]" />
                  <span>Главное в уроке</span>
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-[#E2E8F0]">
                  {lesson.theory.map((point, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: activeCourse.accentHex }}
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Simple Analogy */}
              <section className="mt-6 rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/[0.07] p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                  <Lightbulb className="h-4 w-4" />
                  <span>Простыми словами</span>
                </div>
                <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#FEF3C7]">
                  {lesson.simpleAnalogy}
                </p>
              </section>

              {/* Copyable Code / Formula Example */}
              <section className="mt-6 overflow-hidden rounded-2xl border border-[#38BDF8]/25 bg-[#030712]">
                <div className="flex items-center justify-between gap-3 border-b border-[#1E3A5F]/70 bg-[#081226] px-4 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#7DD3FC] min-w-0">
                    <Code2 className="h-4 w-4 shrink-0" />
                    <span className="truncate">{lesson.codeTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(lesson.codeExample)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#38BDF8]/30 bg-[#0A1933] px-2.5 py-1 text-[11px] font-semibold text-[#CBD5E1] transition-colors hover:border-[#38BDF8] hover:text-[#F8FAFC]"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2DD4BF]" />
                        <span className="text-[#2DD4BF]">Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Копировать</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs sm:text-[13px] leading-relaxed text-[#E2E8F0]">
                  <code>{lesson.codeExample}</code>
                </pre>
              </section>

              {/* Business & Culture Real-World Examples */}
              <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#22D3EE]/25 bg-[#061329]/85 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                    <Briefcase className="h-4 w-4" />
                    <span>В бизнесе и жизни</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {lesson.businessExample}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#A78BFA]/28 bg-[#121232]/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
                    <Sparkles className="h-4 w-4" />
                    <span>Культура и театр народов России</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {lesson.cultureExample}
                  </p>
                </div>
              </section>

              {/* Interactive Self-Check Mini Quiz */}
              <section className="mt-7 rounded-2xl border border-[#38BDF8]/30 bg-[#07142A]/90 p-5 sm:p-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                  <SpaceIcon name="star" size={18} />
                  <span>Мини-проверка знаний</span>
                </div>
                <p className="mt-2.5 text-sm sm:text-base font-semibold text-[#F8FAFC] leading-relaxed">
                  {lesson.checkQuestion}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2.5">
                  {lesson.checkOptions.map((option, idx) => {
                    const isPicked = selectedQuizOption === idx;
                    const isRight = idx === lesson.checkCorrectIndex;
                    let optionStyle =
                      'border-[#1E3A5F] bg-[#040B18]/80 text-[#E2E8F0] hover:border-[#38BDF8]/70';

                    if (isQuizAnswered) {
                      if (isRight) {
                        optionStyle =
                          'border-[#2DD4BF] bg-[#2DD4BF]/15 text-[#CCFBF1]';
                      } else if (isPicked && !isRight) {
                        optionStyle =
                          'border-[#FB7185] bg-[#FB7185]/15 text-[#FFE4E6]';
                      } else {
                        optionStyle =
                          'border-[#1E3A5F]/50 bg-[#040B18]/50 text-[#94A3B8]';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuizSelect(idx)}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 text-left text-sm leading-snug transition-colors ${optionStyle}`}
                      >
                        <span className="font-mono text-xs font-bold opacity-80 mt-0.5 shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>

                {isQuizAnswered && (
                  <div
                    className={`mt-4 rounded-xl border p-3.5 text-sm leading-relaxed ${
                      isQuizCorrect
                        ? 'border-[#2DD4BF]/40 bg-[#2DD4BF]/10 text-[#CCFBF1]'
                        : 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FEF3C7]'
                    }`}
                  >
                    <div className="font-bold">
                      {isQuizCorrect
                        ? 'Верно! Урок автоматически отмечен как пройденный.'
                        : 'Почти! Посмотрите разбор ниже и попробуйте ещё раз.'}
                    </div>
                    <p className="mt-1 opacity-95">{lesson.checkExplanation}</p>
                  </div>
                )}
              </section>

              {/* Lesson Navigation Footer */}
              <div className="mt-7 flex flex-col gap-3 border-t border-[#1E3A5F]/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={() => hasPrev && selectLesson(activeLessonIndex - 1)}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    hasPrev
                      ? 'border-[#38BDF8]/40 bg-[#08152E] text-[#E0F2FE] hover:border-[#38BDF8]'
                      : 'border-[#1E3A5F]/40 bg-[#040916]/50 text-[#475569] cursor-not-allowed'
                  }`}
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Предыдущий урок</span>
                </button>

                {hasNext ? (
                  <button
                    type="button"
                    onClick={() => selectLesson(activeLessonIndex + 1)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#040812] transition-colors hover:bg-[#FBBF24]"
                  >
                    <span>Следующий урок</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={closeCourse}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2DD4BF] px-5 py-2.5 text-sm font-bold text-[#040812] transition-colors hover:bg-[#5EEAD4]"
                  >
                    <Check className="h-4 w-4" />
                    <span>Вернуться к каталогу</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
    );
  }

  // Catalog Mode
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 animate-mission-enter">
      {/* Section Header */}
      <section className="rounded-3xl space-panel-elevated p-6 sm:p-9">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#7DD3FC]">
              <SpaceIcon name="astronaut" size={22} />
              <span>
                {MINI_COURSES.length} курсов · {TOTAL_LESSONS_COUNT} интерактивных уроков
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC] leading-tight">
              Мини-курсы DS, ML и инструментов
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              Короткие практические уроки с простыми аналогиями, готовыми примерами кода и формул,
              кейсами из бизнеса и культуры, а также мини-тестом для закрепления в конце каждого
              урока.
            </p>
          </div>

          {/* Overall Progress Tracker */}
          <div className="w-full lg:w-72 shrink-0 rounded-2xl border border-[#38BDF8]/25 bg-[#040916]/80 p-5">
            <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
              <span>Общий прогресс</span>
              <span className="font-mono text-sm font-bold text-[#2DD4BF] tabular-nums">
                {overallPercent}%
              </span>
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-[#F8FAFC] tabular-nums">
              {totalCompletedCount} / {TOTAL_LESSONS_COUNT}{' '}
              <span className="font-sans text-xs font-medium text-[#94A3B8]">уроков</span>
            </div>
            <div className="relative mt-4 h-2.5 w-full rounded-full bg-[#0B162D] border border-[#1E3A5F]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#22D3EE] to-[#2DD4BF] transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
              <div
                className="absolute -top-2.5 -translate-x-1/2 transition-all duration-300 pointer-events-none"
                style={{ left: `${Math.max(4, Math.min(96, overallPercent))}%` }}
              >
                <SpaceIcon name="satellite" size={22} />
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-[#1E3A5F]/60 pt-5">
          {[
            { id: 'all' as CategoryFilter, label: `Все (${MINI_COURSES.length})` },
            { id: 'ds_ml' as CategoryFilter, label: `DS и ML (${dsMlCount})` },
            { id: 'tools' as CategoryFilter, label: `Инструменты (${toolsCount})` },
            { id: 'interview' as CategoryFilter, label: `Интервью и прод (${interviewCount})` },
          ].map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  isActive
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

      {/* Course Cards Grid */}
      <section className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map((course) => {
          const doneCount = course.lessons.filter((l) => completedSet.has(l.id)).length;
          const totalLessons = course.lessons.length;
          const pct = Math.round((doneCount / totalLessons) * 100);
          const nextLessonIdx = course.lessons.findIndex((l) => !completedSet.has(l.id));
          const resumeIdx = nextLessonIdx === -1 ? 0 : nextLessonIdx;
          const isAllDone = doneCount === totalLessons;

          return (
            <div
              key={course.id}
              className="group flex flex-col justify-between rounded-2xl space-panel p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8]/65"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#040812]/75"
                    style={{ boxShadow: `0 0 18px ${course.accentHex}1f` }}
                  >
                    <SpaceIcon name={course.icon} size={32} />
                  </div>
                  <div className="text-right">
                    <div
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: course.accentHex }}
                    >
                      {course.categoryLabel}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#94A3B8]">{course.levelLabel}</div>
                  </div>
                </div>

                <h2 className="mt-4 font-display text-base sm:text-lg font-bold text-[#F8FAFC] leading-snug group-hover:text-[#38BDF8] transition-colors">
                  {course.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">{course.subtitle}</p>
                <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
                  {course.topicsSummary}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#1E3A5F]/65">
                <div className="flex items-center justify-between text-xs text-[#94A3B8] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <span>~{course.estimatedMinutes} мин · {totalLessons} уроков</span>
                  </span>
                  <span
                    className={
                      isAllDone
                        ? 'font-bold text-[#2DD4BF]'
                        : doneCount > 0
                          ? 'font-semibold text-[#FBBF24]'
                          : 'text-[#94A3B8]'
                    }
                  >
                    {doneCount}/{totalLessons}
                  </span>
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#040916]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: course.accentHex }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => openCourse(course, resumeIdx)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/40 bg-[#08152E] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#E0F2FE] transition-colors hover:border-[#38BDF8] hover:bg-[#0F2752]"
                >
                  <span>
                    {isAllDone
                      ? 'Повторить курс'
                      : doneCount > 0
                        ? `Продолжить (урок ${resumeIdx + 1})`
                        : 'Открыть курс'}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#38BDF8]" />
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
