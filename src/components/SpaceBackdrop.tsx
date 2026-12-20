import React from 'react';
import { SPACE_ASSETS } from '../data/spaceAssets';
import { AppSection, GameState } from '../types/game';

interface SpaceBackdropProps {
  activeSection: AppSection;
  gameState: GameState;
}

const STARS = Array.from({ length: 54 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  const seed2 = ((i + 19) * 7919 + 12347) % 233280;
  const x = (seed / 233280) * 100;
  const y = (seed2 / 233280) * 100;
  const size = i % 10 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.2;
  const color = i % 7 === 0 ? '#7DD3FC' : i % 11 === 0 ? '#FDE68A' : '#F8FAFC';
  const duration = 4 + (i % 5) * 1.4;
  const delay = (i % 7) * 0.6;
  return { id: i, x, y, size, color, duration, delay };
});

export const SpaceBackdrop: React.FC<SpaceBackdropProps> = ({ activeSection, gameState }) => {
  let bgImage: string = SPACE_ASSETS.starshipHero;
  let scrimClass = 'bg-gradient-to-b from-[#040812]/80 via-[#060D1E]/78 to-[#040812]/94';

  if (activeSection === 'play' && (gameState === 'PLAYING' || gameState === 'PAUSED')) {
    bgImage = SPACE_ASSETS.nebulaDeep;
    scrimClass = 'bg-gradient-to-b from-[#040812]/88 via-[#071024]/86 to-[#040812]/94';
  } else if (activeSection === 'play' && gameState === 'GAME_OVER') {
    bgImage = SPACE_ASSETS.ringedPlanet;
    scrimClass = 'bg-gradient-to-b from-[#040812]/78 via-[#071024]/82 to-[#040812]/94';
  } else if (activeSection === 'courses') {
    bgImage = SPACE_ASSETS.nebulaDeep;
    scrimClass = 'bg-gradient-to-b from-[#040812]/88 via-[#071024]/86 to-[#040812]/95';
  } else if (activeSection === 'interview') {
    bgImage = SPACE_ASSETS.ringedPlanet;
    scrimClass = 'bg-gradient-to-b from-[#040812]/88 via-[#061024]/88 to-[#040812]/96';
  } else if (activeSection === 'atlas') {
    bgImage = SPACE_ASSETS.nebulaDeep;
    scrimClass = 'bg-gradient-to-b from-[#040812]/82 via-[#060E21]/84 to-[#040812]/94';
  } else if (activeSection === 'codex') {
    bgImage = SPACE_ASSETS.starshipHero;
    scrimClass = 'bg-gradient-to-b from-[#040812]/90 via-[#060E21]/92 to-[#040812]/96';
  } else if (activeSection === 'records') {
    bgImage = SPACE_ASSETS.ringedPlanet;
    scrimClass = 'bg-gradient-to-b from-[#040812]/80 via-[#060E21]/84 to-[#040812]/94';
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-[#040812] pointer-events-none select-none"
    >
      {/* Real Space Photograph Backdrop */}
      <img
        key={bgImage}
        src={bgImage}
        alt=""
        className="h-full w-full object-cover object-center opacity-55 transition-opacity duration-500"
        referrerPolicy="no-referrer"
      />

      {/* Measured Readability Scrim */}
      <div className={`absolute inset-0 ${scrimClass}`} />

      {/* Subtle Orbital Geometry */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.14]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g className="animate-orbit-slow" style={{ transformOrigin: '720px 450px' }}>
          <ellipse
            cx="720"
            cy="450"
            rx="620"
            ry="290"
            transform="rotate(-12 720 450)"
            stroke="#38BDF8"
            strokeWidth="0.9"
            strokeDasharray="6 10"
          />
        </g>
        <circle cx="1180" cy="180" r="108" stroke="#F59E0B" strokeWidth="0.7" strokeDasharray="3 12" />
      </svg>

      {/* Calm Starfield */}
      <div className="absolute inset-0">
        {STARS.map((star) => (
          <span
            key={star.id}
            className="animate-star-drift absolute rounded-full"
            style={
              {
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                backgroundColor: star.color,
                '--star-dur': `${star.duration}s`,
                '--star-delay': `${star.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Occasional gentle shooting meteor */}
      <span className="shooting-meteor" />
      <span className="shooting-meteor shooting-meteor-delayed" />
    </div>
  );
};
