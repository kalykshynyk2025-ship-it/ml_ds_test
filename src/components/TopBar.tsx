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
    <header className="sticky top-0 z-30 border-b border-[#00F5FF]/25 bg-[#070317]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('play')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#B6FF00] whitespace-nowrap shrink-0 text-left transition-colors hover:text-[#00F5FF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B6FF00]"
        >
          Сказания о Данных
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-7 text-sm font-semibold"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00F5FF] ${
                  isActive
                    ? 'text-[#00F5FF]'
                    : 'text-[#C2C9E6] hover:text-[#B6FF00]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-gradient-to-r from-[#B6FF00] via-[#00F5FF] to-[#FF2A9D]"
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
            className="shape-btn-arc bg-[#B6FF00] px-5 py-2 text-xs sm:text-sm font-extrabold text-[#060312] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#00F5FF] glow-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6FF00]"
          >
            {isPlaying ? 'Выйти в меню' : 'Начать тест'}
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation */}
      <nav
        aria-label="Мобильная навигация"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#2A1E52] px-4 py-2 text-xs font-semibold"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 ${
                isActive ? 'text-[#B6FF00]' : 'text-[#C2C9E6]'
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
