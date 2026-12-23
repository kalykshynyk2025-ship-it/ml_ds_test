import React from 'react';
import { MissionDefinition } from '../types/missions';

interface MissionPlanetProps {
  celestialType: MissionDefinition['celestialType'];
  accentHex?: string;
  secondaryHex?: string;
  size?: number;
  className?: string;
}

export const MissionPlanet: React.FC<MissionPlanetProps> = ({
  celestialType,
  accentHex = '#38BDF8',
  secondaryHex = '#22D3EE',
  size = 56,
  className = '',
}) => {
  const uid = celestialType;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={`g-${uid}`} cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="28%" stopColor={secondaryHex} />
          <stop offset="78%" stopColor={accentHex} />
          <stop offset="100%" stopColor="#081226" />
        </radialGradient>
        <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor={accentHex} stopOpacity="0.34" />
          <stop offset="100%" stopColor={accentHex} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="40" cy="40" r="38" fill={`url(#halo-${uid})`} />

      {celestialType === 'python_world' && (
        <g>
          <circle cx="40" cy="40" r="22" fill={`url(#g-${uid})`} />
          <path
            d="M24 34c7-6 15 2 22-4 5-4 8-1 12 3-1 6-6 11-12 12-8 1-14-3-22 1z"
            fill="#FACC15"
            fillOpacity="0.82"
          />
          <path
            d="M24 46c7 4 16-2 23 3 4 3 8 1 11-2-4 8-11 13-19 13-9 0-16-6-15-14z"
            fill="#0EA5E9"
            fillOpacity="0.72"
          />
          <ellipse
            cx="40"
            cy="40"
            rx="32"
            ry="9"
            transform="rotate(-16 40 40)"
            stroke="#FACC15"
            strokeOpacity="0.72"
            strokeWidth="2.2"
          />
          <circle cx="66" cy="30" r="3.4" fill="#F8FAFC" />
        </g>
      )}

      {celestialType === 'acoustic_moon' && (
        <g>
          <path d="M10 40c3-14 14-24 27-26" stroke={secondaryHex} strokeWidth="2" strokeOpacity="0.55" strokeLinecap="round" />
          <path d="M70 40c-3 14-14 24-27 26" stroke={secondaryHex} strokeWidth="2" strokeOpacity="0.55" strokeLinecap="round" />
          <circle cx="40" cy="40" r="21" fill={`url(#g-${uid})`} />
          <circle cx="32" cy="34" r="4.8" fill="#0B162D" fillOpacity="0.35" />
          <circle cx="48" cy="46" r="6" fill="#0B162D" fillOpacity="0.28" />
          <circle cx="47" cy="29" r="3.2" fill="#0B162D" fillOpacity="0.3" />
          <path
            d="M22 41h4l3-7 4 14 4-19 4 21 4-13 3 7h4l3-3h3"
            stroke="#F0FDFA"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {celestialType === 'rl_pulsar' && (
        <g>
          <path d="M40 6L44 38L40 74L36 38Z" fill={secondaryHex} fillOpacity="0.6" />
          <path d="M6 40L38 36L74 40L38 44Z" fill={accentHex} fillOpacity="0.5" />
          <circle cx="40" cy="40" r="19" fill={`url(#g-${uid})`} />
          <ellipse
            cx="40"
            cy="40"
            rx="28"
            ry="11"
            transform="rotate(32 40 40)"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeOpacity="0.88"
          />
          <ellipse
            cx="40"
            cy="40"
            rx="28"
            ry="11"
            transform="rotate(-32 40 40)"
            stroke="#F472B6"
            strokeWidth="1.8"
            strokeOpacity="0.72"
          />
          <circle cx="40" cy="40" r="6" fill="#FFFBEB" />
        </g>
      )}

      {celestialType === 'gpu_station' && (
        <g>
          <rect x="8" y="31" width="16" height="18" rx="2.5" fill="#0EA5E9" fillOpacity="0.8" stroke="#BAE6FD" strokeWidth="1.2" />
          <rect x="56" y="31" width="16" height="18" rx="2.5" fill="#0EA5E9" fillOpacity="0.8" stroke="#BAE6FD" strokeWidth="1.2" />
          <line x1="16" y1="31" x2="16" y2="49" stroke="#081226" strokeWidth="1.1" />
          <line x1="64" y1="31" x2="64" y2="49" stroke="#081226" strokeWidth="1.1" />
          <line x1="8" y1="40" x2="24" y2="40" stroke="#081226" strokeWidth="1.1" />
          <line x1="56" y1="40" x2="72" y2="40" stroke="#081226" strokeWidth="1.1" />
          <rect x="24" y="37" width="32" height="6" fill="#94A3B8" />
          <polygon points="40,18 55,27 55,53 40,62 25,53 25,27" fill={`url(#g-${uid})`} stroke="#E0F2FE" strokeWidth="1.6" />
          <rect x="33" y="31" width="14" height="18" rx="2" fill="#081226" fillOpacity="0.65" />
          <circle cx="40" cy="37" r="3" fill="#FBBF24" />
          <rect x="35" y="43" width="10" height="2.4" rx="1.2" fill="#22D3EE" />
        </g>
      )}

      {celestialType === 'crystal_db' && (
        <g>
          <ellipse
            cx="40"
            cy="42"
            rx="31"
            ry="10"
            transform="rotate(-14 40 42)"
            stroke="#5EEAD4"
            strokeWidth="1.9"
            strokeOpacity="0.65"
            strokeDasharray="5 4"
          />
          <polygon points="40,13 58,28 53,58 40,67 27,58 22,28" fill={`url(#g-${uid})`} stroke="#CCFBF1" strokeWidth="1.5" />
          <polygon points="40,13 50,34 40,67 30,34" fill="#FFFFFF" fillOpacity="0.22" />
          <ellipse cx="40" cy="29" rx="12" ry="4" stroke="#CCFBF1" strokeWidth="1.5" strokeOpacity="0.8" />
          <path d="M28 38c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5" stroke="#CCFBF1" strokeWidth="1.5" strokeOpacity="0.72" />
          <path d="M29 48c0 2.4 4.9 4.2 11 4.2s11-1.8 11-4.2" stroke="#CCFBF1" strokeWidth="1.5" strokeOpacity="0.65" />
        </g>
      )}

      {celestialType === 'api_relay' && (
        <g>
          <circle cx="40" cy="40" r="19" fill={`url(#g-${uid})`} />
          <ellipse
            cx="40"
            cy="40"
            rx="31"
            ry="11"
            transform="rotate(20 40 40)"
            stroke={secondaryHex}
            strokeWidth="2.1"
            strokeOpacity="0.85"
          />
          <circle cx="15" cy="31" r="4" fill="#FBBF24" />
          <circle cx="65" cy="49" r="3.6" fill="#38BDF8" />
          <circle cx="49" cy="18" r="3.2" fill="#2DD4BF" />
          <path d="M28 45L40 31L52 45" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="40" cy="31" r="3.2" fill="#FFFBEB" />
          <circle cx="28" cy="45" r="2.8" fill="#FFFBEB" />
          <circle cx="52" cy="45" r="2.8" fill="#FFFBEB" />
        </g>
      )}

      {celestialType === 'llm_nebula' && (
        <g>
          <circle cx="31" cy="35" r="18" fill={accentHex} fillOpacity="0.45" />
          <circle cx="49" cy="44" r="18" fill={secondaryHex} fillOpacity="0.45" />
          <circle cx="42" cy="36" r="16" fill={`url(#g-${uid})`} />
          <path
            d="M17 44c6-18 39-22 46-4-7 18-39 22-46 4z"
            stroke="#DDD6FE"
            strokeWidth="1.9"
            strokeOpacity="0.8"
          />
          <circle cx="26" cy="27" r="2.3" fill="#F8FAFC" />
          <circle cx="55" cy="26" r="2" fill="#FDE047" />
          <circle cx="53" cy="54" r="2.6" fill="#67E8F9" />
          <path d="M40 28l2.2 6.8L49 37l-6.8 2.2L40 46l-2.2-6.8L31 37l6.8-2.2z" fill="#FFFBEB" />
        </g>
      )}

      {celestialType === 'shipyard_dock' && (
        <g>
          <circle cx="40" cy="40" r="25" stroke={secondaryHex} strokeWidth="2" strokeDasharray="7 4" strokeOpacity="0.8" />
          <circle cx="40" cy="40" r="18" fill={`url(#g-${uid})`} />
          <path d="M18 40h10M52 40h10M40 18v10M40 52v10" stroke="#E2E8F0" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="33" y="33" width="14" height="14" rx="3" fill="#081226" stroke="#38BDF8" strokeWidth="1.8" />
          <path d="M37 40l2.2 2.4L44 37.5" stroke="#4ADE80" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="60" cy="24" r="3.4" fill="#F59E0B" />
          <circle cx="20" cy="56" r="3" fill="#38BDF8" />
        </g>
      )}
    </svg>
  );
};

export const CoreAiStar: React.FC<{ size?: number }> = ({ size = 104 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="core-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
        <stop offset="32%" stopColor="#F59E0B" stopOpacity="0.58" />
        <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#040812" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="core-sphere" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="40%" stopColor="#FBBF24" />
        <stop offset="82%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#7C2D12" />
      </radialGradient>
    </defs>
    <circle cx="60" cy="60" r="58" fill="url(#core-glow)" />
    <circle cx="60" cy="60" r="36" stroke="#FDE68A" strokeOpacity="0.32" strokeWidth="1.2" strokeDasharray="4 5" />
    <circle cx="60" cy="60" r="24" fill="url(#core-sphere)" />
    <ellipse cx="60" cy="60" rx="33" ry="10" transform="rotate(-18 60 60)" stroke="#FEF08A" strokeOpacity="0.58" strokeWidth="1.5" />
    <ellipse cx="60" cy="60" rx="33" ry="10" transform="rotate(24 60 60)" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.2" />
  </svg>
);
