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
import { SpaceIcon } from './SpaceIcons';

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
      <div
        className="fixed inset-0 bg-[#02050B]/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#38BDF8]/35 bg-[#071124]/96 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#1E3A5F] px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="shrink-0 rounded-2xl border border-[#1E3A5F] bg-[#040B1A] p-2">
              <RealmEmblem realmId={question.realmId} color={insight.realmAccent} size={36} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#94A3B8]">
                <span>{insight.realmName}</span>
                <span aria-hidden="true">·</span>
                <span>{question.topicName}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#38BDF8]">{insight.conceptTitle}</span>
              </div>
              <h2
                id="insight-modal-title"
                className="mt-1 font-display text-sm sm:text-lg font-bold text-[#F8FAFC] leading-snug"
              >
                Вариант {insight.optionLetter}: «{insight.optionText}»
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть разбор"
            className="shrink-0 rounded-xl border border-[#1E3A5F] bg-[#0B1730] p-2 text-[#CBD5E1] transition-colors hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Option Switcher & Tabs */}
        <div className="border-b border-[#1E3A5F]/70 bg-[#050C1B] px-5 py-3 sm:px-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-[#94A3B8] mr-1">Вариант:</span>
            {question.options.map((opt, idx) => {
              const active = idx === optionIndex;
              const isRight = idx === question.correctIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setOptionIndex(idx)}
                  title={opt}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#F59E0B] text-[#040812]'
                      : 'border border-[#1E3A5F] bg-[#09152B] text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#F8FAFC]'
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

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#38BDF8] text-[#040812]'
                      : 'bg-[#0C1933] text-[#CBD5E1] hover:bg-[#142952] hover:text-[#F8FAFC]'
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
          <div
            className={`rounded-2xl border p-4 text-sm leading-relaxed ${
              insight.verdictStatus === 'correct'
                ? 'border-[#14B8A6]/50 bg-[#0A292C]/80 text-[#CCFBF1]'
                : insight.verdictStatus === 'wrong'
                  ? 'border-[#FB923C]/50 bg-[#311810]/80 text-[#FFEDD5]'
                  : 'border-[#8B5CF6]/40 bg-[#1B163A]/80 text-[#E0E7FF]'
            }`}
          >
            <div className="flex items-center gap-2 font-bold mb-1">
              {insight.verdictStatus === 'correct' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#2DD4BF] shrink-0" />
                  <span className="text-[#2DD4BF]">Правильный ответ</span>
                </>
              ) : insight.verdictStatus === 'wrong' ? (
                <>
                  <XCircle className="h-4 w-4 text-[#FB923C] shrink-0" />
                  <span className="text-[#FB923C]">Неверный вариант для этого вопроса</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 text-[#A78BFA] shrink-0" />
                  <span className="text-[#A78BFA]">Справка без спойлера</span>
                </>
              )}
            </div>
            <p>{insight.verdictExplanation}</p>
          </div>

          {showBlock('simple') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#1E3A5F] bg-[#0B1730] p-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#38BDF8]">
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>Что это такое</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#E2E8F0]">{insight.whatIsIt}</p>
              </div>

              <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/[0.07] p-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FBBF24]">
                  <HelpCircle className="h-4 w-4 shrink-0" />
                  <span>Не понял — простыми словами</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#FEF3C7]">
                  {insight.simpleExplanation}
                </p>
              </div>
            </div>
          )}

          {showBlock('business') && (
            <div className="rounded-2xl border border-[#22D3EE]/35 bg-[#082032] p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#22D3EE]">
                <Briefcase className="h-4 w-4 shrink-0" />
                <span>Как используется в бизнесе и жизни</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#E0F2FE]">
                {insight.businessAndLife}
              </p>
            </div>
          )}

          {showBlock('theater') && (
            <div className="rounded-2xl border border-[#A78BFA]/35 bg-[#171336] p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#C4B5FD]">
                <Theater className="h-4 w-4 shrink-0" />
                <span>Иммерсивный театр народов России ({insight.realmName})</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#EDE9FE]">
                {insight.immersiveTheater}
              </p>
            </div>
          )}

          {showBlock('culture') && (
            <div className="rounded-2xl border border-[#14B8A6]/35 bg-[#09242B] p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2DD4BF]">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Продвижение культур народов России ({insight.realmName})</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#CCFBF1]">
                {insight.culturalPromotion}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-[#1E3A5F] bg-[#050C1B] px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] truncate">
            <SpaceIcon name="alien" size={20} />
            <span className="truncate">
              Хранитель: {insight.realmGuardian} · {insight.realmSymbol}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#F59E0B] px-5 py-2 text-xs font-bold text-[#040812] whitespace-nowrap transition-colors hover:bg-[#FBBF24]"
          >
            Понятно, вернуться
          </button>
        </div>
      </div>
    </div>
  );
};
