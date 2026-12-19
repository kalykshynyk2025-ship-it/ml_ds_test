import React from 'react';
import { AppSection, GameState } from '../types/game';

interface TopBarProps {
  activeSection: AppSection;
  gameState: GameState;
  onNavigate: (section: AppSection) => void;
  onPrimaryAction: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'play', label: 'Игра' },
  { id: 'atlas', label: 'Народы и земли' },
  { id: 'codex', label: 'Справочник' },
  { id: 'records', label: 'Рекорды' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  gameState,
  onNavigate,
  onPrimaryAction,
}) => {
  const isPlaying = activeSection === 'play' && (gameState === 'PLAYING' || gameState === 'PAUSED');

  return (
    <header className="sticky top-0 z-30 border-b border-[#E3DFD6] bg-[#F6F4EF]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('play')}
          className="font-display text-2xl font-bold tracking-tight text-[#171A1F] whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D]"
        >
          Сказания о Данных
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D] ${
                  isActive
                    ? 'text-[#0F5C4D] font-semibold'
                    : 'text-[#525866] hover:text-[#171A1F]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#0F5C4D]"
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
            className="rounded-lg bg-[#0F5C4D] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0B463B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
          >
            {isPlaying ? 'Выйти в меню' : 'Начать тест'}
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation */}
      <nav
        aria-label="Мобильная навигация"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#E8E4DC] px-4 py-2 text-xs font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 ${
                isActive ? 'text-[#0F5C4D] font-semibold' : 'text-[#525866]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
