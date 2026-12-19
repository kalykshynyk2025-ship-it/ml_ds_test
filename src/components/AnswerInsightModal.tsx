import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  EyeOff,
  HelpCircle,
  Sparkles,
  Theater,
  X,
  XCircle,
} from 'lucide-react';
import { getAnswerInsight } from '../data/answerInsights';
import { Question } from '../types/game';
import { RealmEmblem } from './RealmEmblems';

type InsightTab = 'all' | 'simple' | 'business' | 'theater' | 'culture';

interface AnswerInsightModalProps {
  question: Question;
  initialOptionIndex: number;
  revealVerdict: boolean;
  onClose: () => void;
}

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г'];

const TABS: { id: InsightTab; label: string }[] = [
  { id: 'all', label: 'Всё сразу' },
  { id: 'simple', label: 'Не понял · Просто' },
  { id: 'business', label: 'Бизнес и жизнь' },
  { id: 'theater', label: 'Иммерсивный театр' },
  { id: 'culture', label: 'Продвижение культуры' },
];

export const AnswerInsightModal: React.FC<AnswerInsightModalProps> = ({
  question,
  initialOptionIndex,
  revealVerdict,
  onClose,
}) => {
  const [optionIndex, setOptionIndex] = useState(initialOptionIndex);
  const [activeTab, setActiveTab] = useState<InsightTab>('all');

  useEffect(() => {
    setOptionIndex(initialOptionIndex);
  }, [initialOptionIndex, question.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const insight = getAnswerInsight(question, optionIndex, { revealVerdict });

  const showBlock = (id: Exclude<InsightTab, 'all'>) => activeTab === 'all' || activeTab === id;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="insight-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#04020D]/80 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Surface (Soft Organic Outer Curve) */}
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden shape-cosmic-soft border border-[#00F5FF]/45 bg-[#0C0720]/96 glow-cyan">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#2C1F5C] px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="shrink-0 shape-cosmic-strict border border-[#3A2875] bg-[#140B33] p-2">
              <RealmEmblem realmId={question.realmId} color={insight.realmAccent} size={36} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#A9B2D8]">
                <span>{insight.realmName}</span>
                <span aria-hidden="true">·</span>
                <span>{question.topicName}</span>
                <span aria-hidden="true">·</span>
                <span>{insight.conceptTitle}</span>
              </div>
              <h2
                id="insight-modal-title"
                className="mt-1 font-display text-base sm:text-lg font-bold text-[#F4F7FF] leading-snug"
              >
                Вариант {insight.optionLetter}: «{insight.optionText}»
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть разбор"
            className="shrink-0 shape-btn-strict border border-[#3D2C7A] bg-[#170D3B] p-2 text-[#C2C9E6] transition-colors hover:border-[#FF2A9D] hover:text-[#FF2A9D] focus-visible:outline-2 focus-visible:outline-[#B6FF00]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Option Switcher (Jump between all 4 answers A/B/V/G) */}
        <div className="border-b border-[#251952] bg-[#090418]/80 px-5 py-2.5 sm:px-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-[#9BA4CC] mr-1">
              Выбрать ответ:
            </span>
            {question.options.map((opt, idx) => {
              const active = idx === optionIndex;
              const isRight = idx === question.correctIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setOptionIndex(idx)}
                  title={opt}
                  className={`inline-flex items-center gap-1.5 shape-btn-organic px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#B6FF00] text-[#060312] glow-lime'
                      : 'border border-[#33246A] bg-[#130A30] text-[#C2C9E6] hover:border-[#00F5FF] hover:text-[#F4F7FF]'
                  }`}
                >
                  <span>{OPTION_LETTERS[idx]}</span>
                  {revealVerdict && isRight && (
                    <span className="text-[10px]">{active ? '✓' : '· верно'}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Section Filter Tabs */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shape-btn-strict px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#00F5FF] text-[#060312]'
                      : 'bg-[#170D3B] text-[#B8C1E8] hover:bg-[#231554] hover:text-[#F4F7FF]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 space-y-4">
          {/* Verdict / Status Callout */}
          <div
            className={`shape-panel-wave border p-4 text-sm leading-relaxed ${
              insight.verdictStatus === 'correct'
                ? 'border-[#B6FF00]/60 bg-[#B6FF00]/10 text-[#EAFFB0]'
                : insight.verdictStatus === 'wrong'
                  ? 'border-[#FF2A9D]/60 bg-[#FF2A9D]/10 text-[#FFC2E3]'
                  : 'border-[#A855F7]/45 bg-[#A855F7]/10 text-[#DFD1FF]'
            }`}
          >
            <div className="flex items-center gap-2 font-bold mb-1">
              {insight.verdictStatus === 'correct' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#B6FF00] shrink-0" />
                  <span className="text-[#B6FF00]">Правильный ответ</span>
                </>
              ) : insight.verdictStatus === 'wrong' ? (
                <>
                  <XCircle className="h-4 w-4 text-[#FF2A9D] shrink-0" />
                  <span className="text-[#FF2A9D]">Неверный вариант для этого вопроса</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 text-[#C77DFF] shrink-0" />
                  <span className="text-[#C77DFF]">Режим подсказки без спойлера</span>
                </>
              )}
            </div>
            <p>{insight.verdictExplanation}</p>
          </div>

          {/* 1. Что это такое & Простыми словами (Не понял) */}
          {showBlock('simple') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="shape-cosmic-soft border border-[#2F2260] bg-[#130B30]/90 p-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#00F5FF]">
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>Что это такое</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#E4EAFF]">{insight.whatIsIt}</p>
              </div>

              <div className="shape-panel-wave border border-[#B6FF00]/45 bg-[#B6FF00]/[0.07] p-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#B6FF00]">
                  <HelpCircle className="h-4 w-4 shrink-0" />
                  <span>Не понял — простыми словами</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F1FFD0]">
                  {insight.simpleExplanation}
                </p>
              </div>
            </div>
          )}

          {/* 2. Как используется в бизнесе и жизни */}
          {showBlock('business') && (
            <div className="strict-frame-cyan">
              <div className="strict-frame-inner-sm bg-[#120A2D] p-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FFE600]">
                  <Briefcase className="h-4 w-4 shrink-0" />
                  <span>Как используется в бизнесе и жизни</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F4F7FF]">
                  {insight.businessAndLife}
                </p>
              </div>
            </div>
          )}

          {/* 3. Иммерсивный театр народов России */}
          {showBlock('theater') && (
            <div className="shape-cosmic-soft border border-[#FF2A9D]/45 bg-[#FF2A9D]/[0.07] p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#FF2A9D]">
                <Theater className="h-4 w-4 shrink-0" />
                <span>Иммерсивный театр народов России ({insight.realmName})</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#FFE3F2]">
                {insight.immersiveTheater}
              </p>
            </div>
          )}

          {/* 4. Продвижение культур народов России */}
          {showBlock('culture') && (
            <div className="shape-panel-wave border border-[#00FF9C]/45 bg-[#00FF9C]/[0.07] p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#00FF9C]">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Продвижение культур народов России ({insight.realmName})</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#DCFFF0]">
                {insight.culturalPromotion}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-[#2C1F5C] bg-[#090418]/90 px-5 py-3.5 sm:px-7">
          <span className="text-xs text-[#9BA4CC] truncate">
            Хранитель: {insight.realmGuardian} · {insight.realmSymbol}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="shape-btn-arc bg-[#B6FF00] px-5 py-2 text-xs font-extrabold text-[#060312] whitespace-nowrap transition-transform hover:scale-[1.03] hover:bg-[#C8FF38]"
          >
            Понятно, вернуться
          </button>
        </div>
      </div>
    </div>
  );
};
