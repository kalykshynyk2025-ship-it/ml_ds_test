import React from 'react';

const STARS = Array.from({ length: 78 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  const seed2 = ((i + 17) * 7919 + 12347) % 233280;
  const x = (seed / 233280) * 100;
  const y = (seed2 / 233280) * 100;
  const size = i % 11 === 0 ? 3.5 : i % 4 === 0 ? 2.4 : 1.5;
  const palette = ['#F4F7FF', '#B6FF00', '#00F5FF', '#FF2A9D', '#FFE600', '#C77DFF'];
  const color = i % 3 === 0 ? palette[i % palette.length] : '#F4F7FF';
  const duration = 2.6 + (i % 7) * 0.75;
  const delay = (i % 9) * 0.45;
  return { id: i, x, y, size, color, duration, delay };
});

export const CosmicBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-[#060312] pointer-events-none select-none"
    >
      {/* Deep space radial base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(168, 85, 247, 0.24) 0%, rgba(10, 5, 32, 0) 65%), radial-gradient(ellipse 70% 55% at 12% 32%, rgba(0, 245, 255, 0.16) 0%, rgba(6, 3, 18, 0) 60%), radial-gradient(ellipse 65% 55% at 88% 72%, rgba(182, 255, 0, 0.14) 0%, rgba(6, 3, 18, 0) 60%), radial-gradient(ellipse 55% 45% at 72% 18%, rgba(255, 42, 157, 0.17) 0%, rgba(6, 3, 18, 0) 58%)',
        }}
      />

      {/* Drifting toxic nebula clouds */}
      <div
        className="animate-drift-nebula absolute -left-32 top-1/4 h-[520px] w-[520px] rounded-full blur-[110px]"
        style={{ background: 'radial-gradient(circle, rgba(0,245,255,0.22) 0%, transparent 70%)' }}
      />
      <div
        className="animate-drift-nebula absolute -right-28 top-12 h-[480px] w-[480px] rounded-full blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(255,42,157,0.22) 0%, transparent 70%)',
          animationDelay: '-6s',
        }}
      />
      <div
        className="animate-drift-nebula absolute bottom-[-160px] left-1/3 h-[560px] w-[560px] rounded-full blur-[130px]"
        style={{
          background: 'radial-gradient(circle, rgba(182,255,0,0.17) 0%, transparent 70%)',
          animationDelay: '-11s',
        }}
      />

      {/* Perspective cosmic coordinate arcs & subtle orbital rings */}
      <svg
        className="absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g className="animate-orbit-slow" style={{ transformOrigin: '720px 450px' }}>
          <ellipse
            cx="720"
            cy="450"
            rx="610"
            ry="290"
            transform="rotate(-14 720 450)"
            stroke="#00F5FF"
            strokeWidth="0.9"
            strokeDasharray="6 10"
          />
          <ellipse
            cx="720"
            cy="450"
            rx="470"
            ry="420"
            transform="rotate(24 720 450)"
            stroke="#B6FF00"
            strokeWidth="0.8"
            strokeDasharray="3 14"
          />
        </g>
        <circle cx="1180" cy="190" r="95" stroke="#FF2A9D" strokeWidth="0.8" strokeOpacity="0.6" />
        <circle cx="1180" cy="190" r="128" stroke="#FFE600" strokeWidth="0.6" strokeDasharray="4 8" />
        <circle cx="210" cy="700" r="130" stroke="#00F5FF" strokeWidth="0.8" strokeOpacity="0.5" />
        <path
          d="M0 780 Q360 660 720 740 T1440 690"
          stroke="url(#cosmicHorizon)"
          strokeWidth="1.2"
          strokeOpacity="0.5"
        />
        <defs>
          <linearGradient id="cosmicHorizon" x1="0" y1="0" x2="1440" y2="0">
            <stop offset="0%" stopColor="#00F5FF" />
            <stop offset="48%" stopColor="#B6FF00" />
            <stop offset="100%" stopColor="#FF2A9D" />
          </linearGradient>
        </defs>
      </svg>

      {/* Multi-color twinkling starfield */}
      <div className="absolute inset-0">
        {STARS.map((star) => (
          <span
            key={star.id}
            className="animate-twinkle absolute rounded-full"
            style={
              {
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                backgroundColor: star.color,
                boxShadow: star.size > 2 ? `0 0 8px ${star.color}` : 'none',
                '--twinkle-dur': `${star.duration}s`,
                '--twinkle-delay': `${star.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
};
