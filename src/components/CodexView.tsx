import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { LEVEL_META_MAP, LEVELS_META } from '../data/levelsMeta';
import { QUESTIONS } from '../data/questions';
import { REALM_MAP, TOPIC_LABELS } from '../data/realms';
import { TopicId } from '../types/game';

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
        <p className="text-xs font-medium text-[#6B7280]">
          Учебный справочник · {QUESTIONS.length} вопросов по 12 уровням сложности
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#171A1F] sm:text-4xl text-balance">
          Справочник аналитика данных
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525866]">
          Переключайте уровень сложности (от 1 «Очень просто» до 12 «Очень сложно») или ищите нужную
          тему: Hadoop, Spark, SQL, JSON, Python, Git, ML и архитектуру данных.
        </p>
      </div>

      {/* Level + Topic + Search Toolbar */}
      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <label htmlFor="codex-level-select" className="text-xs font-medium text-[#525866]">
              Уровень:
            </label>
            <select
              id="codex-level-select"
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="rounded-lg border border-[#DCD7CC] bg-white px-3 py-2 text-sm font-medium text-[#171A1F] focus:border-[#0F5C4D] focus:outline-none"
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
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по темам и словам..."
              className="w-full rounded-lg border border-[#DCD7CC] bg-white py-2 pl-9 pr-3 text-sm text-[#171A1F] placeholder:text-[#8C919B] focus:border-[#0F5C4D] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#ECE9E0] p-1">
            {TOPIC_FILTERS.map((tab) => {
              const active = topicFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTopicFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-[#171A1F] shadow-sm'
                      : 'text-[#525866] hover:text-[#171A1F]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-[#6B7280] tabular-nums">
            Показано: {filteredQuestions.length}
          </span>
        </div>
      </div>

      {/* Question Cards List */}
      <div className="mt-6 space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-[#DFDBD0] bg-white p-8 text-center text-sm text-[#525866]">
            По вашему запросу ничего не найдено. Попробуйте выбрать «Все уровни» или изменить запрос.
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const realm = REALM_MAP[q.realmId];
            const lvl = LEVEL_META_MAP[q.level];
            return (
              <article
                key={q.id}
                className="rounded-xl border border-[#DFDBD0] bg-white p-5 sm:p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#6B7280]">
                  <span className="font-mono font-semibold text-[#171A1F] tabular-nums">
                    Ур. {q.level} · #{q.numberInExam}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{lvl?.difficultyLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{realm.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{q.topicName}</span>
                  {q.fromSourceTest && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0F5C4D]">Из базового теста</span>
                    </>
                  )}
                </div>

                <h2 className="mt-2 text-base sm:text-lg font-semibold text-[#171A1F]">
                  {q.prompt}
                </h2>

                {q.codeSnippet && (
                  <pre className="mt-3 overflow-x-auto rounded-lg bg-[#1C2026] p-3.5 font-mono text-xs text-[#F1F3F5]">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                <div className="mt-3 rounded-lg bg-[#F2F8F6] border border-[#CBE0D9] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#123D34]">
                  Верный ответ: {q.options[q.correctIndex]}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#434954]">{q.explanation}</p>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
