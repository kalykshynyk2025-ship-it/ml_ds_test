import React, { useMemo, useState } from 'react';
import { HelpCircle, Search } from 'lucide-react';
import { LEVEL_META_MAP, LEVELS_META } from '../data/levelsMeta';
import { QUESTIONS } from '../data/questions';
import { REALM_MAP, TOPIC_LABELS } from '../data/realms';
import { Question, TopicId } from '../types/game';
import { AnswerInsightModal } from './AnswerInsightModal';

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
        <p className="text-xs font-semibold text-[#00F5FF]">
          Учебный справочник · {QUESTIONS.length} вопросов по 12 уровням сложности
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F4F7FF] sm:text-4xl text-balance">
          Справочник аналитика данных
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#C9D0EE]">
          Нажимайте на любой из 4 вариантов ответа или кнопку «Не понял», чтобы открыть простое
          объяснение, применение в бизнесе и жизни, идеи для иммерсивного театра и продвижения
          культур народов России.
        </p>
      </div>

      {/* Level + Topic + Search Toolbar */}
      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <label htmlFor="codex-level-select" className="text-xs font-bold text-[#00F5FF]">
              Уровень:
            </label>
            <select
              id="codex-level-select"
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="shape-btn-strict border border-[#3B2A75] bg-[#120A2D] px-3.5 py-2 text-sm font-semibold text-[#F4F7FF] focus:border-[#B6FF00] focus:outline-none"
            >
              <option value="all">Все уровни (360 вопросов)</option>
              {LEVELS_META.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  Уровень {lvl.id} · {lvl.difficultyLabel} — {lvl.title}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00F5FF]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по темам и словам..."
              className="w-full shape-btn-organic border border-[#3B2A75] bg-[#120A2D] py-2 pl-9 pr-3 text-sm text-[#F4F7FF] placeholder:text-[#848DB8] focus:border-[#B6FF00] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 shape-cosmic-soft border border-[#33236B] bg-[#0B0620] p-1">
            {TOPIC_FILTERS.map((tab) => {
              const active = topicFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTopicFilter(tab.id)}
                  className={`shape-btn-organic px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#B6FF00] text-[#060312]'
                      : 'text-[#C2C9E6] hover:text-[#F4F7FF]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-bold text-[#FFE600] tabular-nums">
            Показано: {filteredQuestions.length}
          </span>
        </div>
      </div>

      {/* Question Cards List */}
      <div className="mt-6 space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="shape-cosmic-soft border border-[#35256E] cosmic-glass p-8 text-center text-sm text-[#C2C9E6]">
            По вашему запросу ничего не найдено. Попробуйте выбрать «Все уровни» или изменить
            запрос.
          </div>
        ) : (
          filteredQuestions.map((q, idx) => {
            const realm = REALM_MAP[q.realmId];
            const lvl = LEVEL_META_MAP[q.level];
            return (
              <article
                key={q.id}
                className={`${
                  idx % 2 === 0 ? 'shape-cosmic-soft' : 'shape-panel-wave'
                } border border-[#35256E] cosmic-glass p-5 sm:p-6 glow-card`}
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#A9B2D8]">
                  <span className="font-mono font-bold text-[#00F5FF] tabular-nums">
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
                      <span className="text-[#B6FF00]">Из базового теста</span>
                    </>
                  )}
                </div>

                <h2 className="mt-2 text-base sm:text-lg font-bold text-[#F4F7FF]">{q.prompt}</h2>

                {q.codeSnippet && (
                  <pre className="mt-3 overflow-x-auto shape-cosmic-strict border border-[#00F5FF]/35 bg-[#060312] p-3.5 font-mono text-xs text-[#B6FF00]">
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
                        className={`flex items-center justify-between gap-2 shape-btn-organic border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                          isRight
                            ? 'border-[#B6FF00]/65 bg-[#B6FF00]/12 text-[#EAFFB0] hover:bg-[#B6FF00]/20'
                            : 'border-[#33236B] bg-[#0C0720] text-[#C2C9E6] hover:border-[#00F5FF] hover:text-[#F4F7FF]'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="font-mono font-bold mr-1.5">
                            {OPTION_LETTERS[optIdx]}.
                          </span>
                          {opt}
                        </span>
                        <HelpCircle className="h-3.5 w-3.5 shrink-0 opacity-80" />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#2E2060]">
                  <p className="flex-1 text-sm leading-relaxed text-[#C9D0EE]">{q.explanation}</p>
                  <button
                    type="button"
                    onClick={() => setModalTarget({ question: q, optionIndex: q.correctIndex })}
                    className="inline-flex items-center gap-1.5 shape-btn-arc bg-[#FFE600] px-4 py-1.5 text-xs font-extrabold text-[#060312] whitespace-nowrap transition-colors hover:bg-[#B6FF00]"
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
