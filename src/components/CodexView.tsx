import React, { useMemo, useState } from 'react';
import { HelpCircle, Search } from 'lucide-react';
import { LEVEL_META_MAP, LEVELS_META } from '../data/levelsMeta';
import { QUESTIONS } from '../data/questions';
import { REALM_MAP, TOPIC_LABELS } from '../data/realms';
import { Question, TopicId } from '../types/game';
import { AnswerInsightModal } from './AnswerInsightModal';
import { SpaceIcon } from './SpaceIcons';

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г'];

const TOPIC_FILTERS: { id: 'all' | TopicId; label: string }[] = [
  { id: 'all', label: 'Все темы' },
  { id: 'ml_ds', label: TOPIC_LABELS.ml_ds },
  { id: 'sql_etl', label: TOPIC_LABELS.sql_etl },
  { id: 'spark_hadoop', label: TOPIC_LABELS.spark_hadoop },
  { id: 'json_python', label: TOPIC_LABELS.json_python },
  { id: 'git', label: TOPIC_LABELS.git },
];

export const CodexView: React.FC = () => {
  const [levelFilter, setLevelFilter] = useState<'all' | number>(2);
  const [topicFilter, setTopicFilter] = useState<'all' | TopicId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalTarget, setModalTarget] = useState<{
    question: Question;
    optionIndex: number;
  } | null>(null);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return QUESTIONS.filter((q) => {
      if (levelFilter !== 'all' && q.level !== levelFilter) return false;
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      if (!qLower) return true;
      return (
        q.prompt.toLowerCase().includes(qLower) ||
        q.explanation.toLowerCase().includes(qLower) ||
        q.topicName.toLowerCase().includes(qLower) ||
        REALM_MAP[q.realmId].name.toLowerCase().includes(qLower)
      );
    });
  }, [levelFilter, topicFilter, searchQuery]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#38BDF8]">
          <SpaceIcon name="telescope" size={20} />
          <span>Бортовой справочник · {QUESTIONS.length} заданий по 12 уровням</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-4xl text-balance">
          Справочник аналитика данных
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
          Нажимайте на любой вариант ответа или кнопку «Не понял», чтобы увидеть простое объяснение,
          применение в бизнесе и жизни, идеи для иммерсивного театра и продвижения культур народов
          России.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <label htmlFor="codex-level-select" className="text-xs font-semibold text-[#38BDF8]">
              Уровень:
            </label>
            <select
              id="codex-level-select"
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="rounded-xl border border-[#1E3A5F] bg-[#071124] px-3.5 py-2 text-sm font-medium text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
            >
              <option value="all">Все уровни ({QUESTIONS.length} вопросов)</option>
              {LEVELS_META.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  Уровень {lvl.id} · {lvl.difficultyLabel} — {lvl.title}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#38BDF8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по темам и словам..."
              className="w-full rounded-xl border border-[#1E3A5F] bg-[#071124] py-2 pl-9 pr-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#1E3A5F] bg-[#060E1F] p-1">
            {TOPIC_FILTERS.map((tab) => {
              const active = topicFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTopicFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#38BDF8] text-[#040812]'
                      : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-semibold text-[#FBBF24] tabular-nums">
            Показано: {filteredQuestions.length}
          </span>
        </div>
      </div>

      {/* Question Cards List */}
      <div className="mt-6 space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl space-panel p-8 text-center text-sm text-[#CBD5E1]">
            По вашему запросу ничего не найдено. Попробуйте выбрать «Все уровни» или изменить
            запрос.
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const realm = REALM_MAP[q.realmId];
            const lvl = LEVEL_META_MAP[q.level];
            return (
              <article key={q.id} className="rounded-2xl space-panel p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#94A3B8]">
                  <span className="font-mono font-bold text-[#38BDF8] tabular-nums">
                    Ур. {q.level} · #{q.numberInExam}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{lvl?.difficultyLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: realm.accentHex }} className="font-semibold">
                    {realm.name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{q.topicName}</span>
                  {q.fromSourceTest && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#FBBF24]">Из базового теста</span>
                    </>
                  )}
                </div>

                <h2 className="mt-2 text-base sm:text-lg font-bold text-[#F8FAFC]">{q.prompt}</h2>

                {q.codeSnippet && (
                  <pre className="mt-3 overflow-x-auto rounded-xl border border-[#1E3A5F] bg-[#030710] p-3.5 font-mono text-xs text-[#7DD3FC]">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isRight = optIdx === q.correctIndex;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setModalTarget({ question: q, optionIndex: optIdx })}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                          isRight
                            ? 'border-[#14B8A6]/60 bg-[#0A292C] text-[#CCFBF1] hover:bg-[#0D3539]'
                            : 'border-[#1E3A5F] bg-[#060E1F] text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="font-mono font-bold mr-1.5">
                            {OPTION_LETTERS[optIdx]}.
                          </span>
                          {opt}
                        </span>
                        <HelpCircle className="h-3.5 w-3.5 shrink-0 opacity-75" />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1E3A5F]/60">
                  <p className="flex-1 text-sm leading-relaxed text-[#CBD5E1]">{q.explanation}</p>
                  <button
                    type="button"
                    onClick={() => setModalTarget({ question: q, optionIndex: q.correctIndex })}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3.5 py-1.5 text-xs font-bold text-[#040812] whitespace-nowrap transition-colors hover:bg-[#FBBF24]"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Не понял</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {modalTarget && (
        <AnswerInsightModal
          question={modalTarget.question}
          initialOptionIndex={modalTarget.optionIndex}
          revealVerdict={true}
          onClose={() => setModalTarget(null)}
        />
      )}
    </div>
  );
};
