import React from 'react';
import { AppSection, GameState } from '../types/game';
import { SpaceIcon, SpaceIconName } from './SpaceIcons';

interface TopBarProps {
  activeSection: AppSection;
  gameState: GameState;
  isInMission?: boolean;
  onNavigate: (section: AppSection) => void;
  onPrimaryAction: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string; icon: SpaceIconName }[] = [
  { id: 'missions', label: 'Миссии', icon: 'galaxy' },
  { id: 'play', label: 'Тест', icon: 'planet' },
  { id: 'courses', label: 'Курсы', icon: 'astronaut' },
  { id: 'interview', label: 'Интервью', icon: 'helmet' },
  { id: 'atlas', label: 'Атлас', icon: 'telescope' },
  { id: 'report', label: 'Отчёт', icon: 'satellite' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  gameState,
  isInMission = false,
  onNavigate,
  onPrimaryAction,
}) => {
  const isPlaying = activeSection === 'play' && (gameState === 'PLAYING' || gameState === 'PAUSED');

  const isItemActive = (id: AppSection) => {
    if (activeSection === id) return true;
    if (id === 'report' && (activeSection === 'records' || activeSection === 'codex')) {
      return true;
    }
    return false;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#38BDF8]/18 bg-[#040812]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('missions')}
          className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-bold tracking-tight text-[#F1F5F9] whitespace-nowrap shrink-0 text-left transition-colors hover:text-[#38BDF8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38BDF8]"
        >
          <SpaceIcon name="planetBlue" size={26} />
          <span>Сказания о Данных</span>
        </button>

        {/* Zone 2: Clean single-line nav links with OpenMoji-style space icons */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isItemActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative inline-flex items-center gap-2 py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38BDF8] ${
                  isActive
                    ? 'text-[#38BDF8] font-semibold'
                    : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                }`}
              >
                <SpaceIcon name={item.icon} size={18} />
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[14px] h-[2px] bg-[#38BDF8]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-[#040812] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#FBBF24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
          >
            <SpaceIcon name={isPlaying || isInMission ? 'station' : 'rocket'} size={18} />
            <span>{isInMission ? 'К карте' : isPlaying ? 'В меню' : 'Миссии'}</span>
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation */}
      <nav
        aria-label="Мобильная навигация"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[#1E3A5F]/60 px-4 py-2 text-xs font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = isItemActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`inline-flex items-center gap-1.5 py-1 whitespace-nowrap shrink-0 ${
                isActive ? 'text-[#38BDF8] font-semibold' : 'text-[#CBD5E1]'
              }`}
            >
              <SpaceIcon name={item.icon} size={15} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
