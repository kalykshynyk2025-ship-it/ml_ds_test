import React from 'react';

export type SpaceIconName =
  | 'rocket'
  | 'planet'
  | 'earth'
  | 'moon'
  | 'sun'
  | 'satellite'
  | 'astronaut'
  | 'ufo'
  | 'comet'
  | 'telescope'
  | 'alien'
  | 'galaxy'
  | 'dish'
  | 'rover'
  | 'star'
  | 'helmet'
  | 'planetBlue'
  | 'station';

interface SpaceIconProps {
  name: SpaceIconName;
  size?: number;
  className?: string;
}

const STROKE = '#0F172A';

export const SpaceIcon: React.FC<SpaceIconProps> = ({ name, size = 24, className = '' }) => {
  const svgProps = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: `shrink-0 ${className}`,
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'rocket':
      return (
        <svg {...svgProps}>
          {/* Exhaust flame */}
          <path
            d="M17 47C12 49 9 54 9 55C10 55 15 52 17 47Z"
            fill="#FACC15"
            stroke={STROKE}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M21 43C15 44 12 49 11 52C14 51 19 48 21 43Z"
            fill="#FB923C"
            stroke={STROKE}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Fins */}
          <path
            d="M22 25L11 31L18 39L25 36"
            fill="#F43F5E"
            stroke={STROKE}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M39 42L33 53L25 46L28 39"
            fill="#F43F5E"
            stroke={STROKE}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Body */}
          <path
            d="M52 12C43 13 31 19 23 28L18 37L27 46L36 41C45 33 51 21 52 12Z"
            fill="#F1F5F9"
            stroke={STROKE}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Nose cone */}
          <path
            d="M52 12C47 12.5 41 15 36 19L45 28C49 23 51.5 17 52 12Z"
            fill="#FB923C"
            stroke={STROKE}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Window */}
          <circle cx="34" cy="30" r="6" fill="#38BDF8" stroke={STROKE} strokeWidth="2.6" />
          <circle cx="32.2" cy="28.2" r="1.8" fill="#E0F2FE" />
        </svg>
      );

    case 'planet':
      return (
        <svg {...svgProps}>
          <ellipse
            cx="32"
            cy="33"
            rx="27"
            ry="8"
            transform="rotate(-18 32 33)"
            stroke={STROKE}
            strokeWidth="6.5"
          />
          <ellipse
            cx="32"
            cy="33"
            rx="27"
            ry="8"
            transform="rotate(-18 32 33)"
            stroke="#FBBF24"
            strokeWidth="3.2"
          />
          <circle cx="32" cy="32" r="16" fill="#EA580C" stroke={STROKE} strokeWidth="2.8" />
          <path
            d="M17.5 27C24 24 38 22 46.5 26"
            stroke="#FDBA74"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M18 37C26 35 38 33 46 36"
            stroke="#9A3412"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Front arc of ring */}
          <path
            d="M6.5 41.2C10.5 44.8 25 43.2 38.2 39C49.5 35.4 57.5 29.8 57.6 25"
            stroke={STROKE}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M6.5 41.2C10.5 44.8 25 43.2 38.2 39C49.5 35.4 57.5 29.8 57.6 25"
            stroke="#FDE047"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'planetBlue':
      return (
        <svg {...svgProps}>
          <circle cx="32" cy="32" r="16" fill="#22D3EE" stroke={STROKE} strokeWidth="2.8" />
          <circle cx="26" cy="27" r="3.5" fill="#0891B2" />
          <circle cx="38" cy="36" r="4" fill="#0891B2" />
          <circle cx="36" cy="23" r="2.2" fill="#A5F3FC" />
          <ellipse
            cx="32"
            cy="32"
            rx="26"
            ry="10"
            transform="rotate(-24 32 32)"
            stroke="#38BDF8"
            strokeWidth="2.6"
          />
          <circle cx="11" cy="26" r="4" fill="#FACC15" stroke={STROKE} strokeWidth="2.2" />
          <circle cx="53" cy="36" r="3" fill="#FB923C" stroke={STROKE} strokeWidth="2.2" />
        </svg>
      );

    case 'earth':
      return (
        <svg {...svgProps}>
          <circle cx="32" cy="32" r="22" fill="#0EA5E9" stroke={STROKE} strokeWidth="2.8" />
          <path
            d="M21 15C25 18 27 23 23 27C19 31 15 28 13 33C11 38 17 44 24 44C28 44 30 39 27 35C25 32 31 28 34 25C37 22 35 16 32 13"
            fill="#22C55E"
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M42 20C46 22 50 28 48 34C46 40 40 43 38 39C36 35 41 31 39 27C37 24 39 21 42 20Z"
            fill="#4ADE80"
            stroke={STROKE}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'moon':
      return (
        <svg {...svgProps}>
          <circle cx="32" cy="32" r="21" fill="#CBD5E1" stroke={STROKE} strokeWidth="2.8" />
          <path
            d="M44 15A21 21 0 0 1 17 47A21 21 0 1 0 44 15Z"
            fill="#94A3B8"
            opacity="0.55"
          />
          <circle cx="24" cy="24" r="4.5" fill="#94A3B8" stroke={STROKE} strokeWidth="2" />
          <circle cx="39" cy="38" r="5.5" fill="#94A3B8" stroke={STROKE} strokeWidth="2" />
          <circle cx="25" cy="41" r="2.5" fill="#64748B" />
          <circle cx="38" cy="22" r="2.5" fill="#E2E8F0" />
        </svg>
      );

    case 'sun':
      return (
        <svg {...svgProps}>
          <path
            d="M32 6L37 16L48 13L45 24L56 30L46 37L49 48L38 45L32 56L26 45L15 48L18 37L8 30L19 24L16 13L27 16L32 6Z"
            fill="#FB923C"
            stroke={STROKE}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="31" r="14" fill="#FACC15" stroke={STROKE} strokeWidth="2.6" />
          <circle cx="28" cy="27" r="3" fill="#FEF9C3" />
        </svg>
      );

    case 'satellite':
      return (
        <svg {...svgProps}>
          <g transform="rotate(-35 32 32)">
            <rect
              x="6"
              y="24"
              width="17"
              height="16"
              rx="2"
              fill="#38BDF8"
              stroke={STROKE}
              strokeWidth="2.6"
            />
            <path d="M11.5 24V40M17 24V40M6 32H23" stroke={STROKE} strokeWidth="1.8" />
            <rect
              x="41"
              y="24"
              width="17"
              height="16"
              rx="2"
              fill="#38BDF8"
              stroke={STROKE}
              strokeWidth="2.6"
            />
            <path d="M46.5 24V40M52 24V40M41 32H58" stroke={STROKE} strokeWidth="1.8" />
            <path d="M23 32H41" stroke={STROKE} strokeWidth="3.5" />
            <rect
              x="25"
              y="20"
              width="14"
              height="24"
              rx="3"
              fill="#E2E8F0"
              stroke={STROKE}
              strokeWidth="2.6"
            />
            <circle cx="32" cy="29" r="3" fill="#F59E0B" stroke={STROKE} strokeWidth="2" />
            <path d="M32 44V52" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="32" cy="53" r="2.5" fill="#F43F5E" stroke={STROKE} strokeWidth="1.8" />
          </g>
        </svg>
      );

    case 'astronaut':
      return (
        <svg {...svgProps}>
          {/* Backpack */}
          <rect
            x="17"
            y="28"
            width="30"
            height="19"
            rx="5"
            fill="#94A3B8"
            stroke={STROKE}
            strokeWidth="2.5"
          />
          {/* Body */}
          <path
            d="M21 52V36C21 31 25 28 32 28C39 28 43 31 43 36V52"
            fill="#F1F5F9"
            stroke={STROKE}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect
            x="27"
            y="36"
            width="10"
            height="7"
            rx="1.5"
            fill="#38BDF8"
            stroke={STROKE}
            strokeWidth="2"
          />
          <circle cx="30" cy="39.5" r="1.2" fill="#FACC15" />
          <circle cx="34" cy="39.5" r="1.2" fill="#F43F5E" />
          {/* Helmet */}
          <circle cx="32" cy="20" r="12" fill="#F1F5F9" stroke={STROKE} strokeWidth="2.8" />
          <rect
            x="23"
            y="13"
            width="18"
            height="13"
            rx="6"
            fill="#1E1B4B"
            stroke={STROKE}
            strokeWidth="2.5"
          />
          <path
            d="M26 17C27.5 15.5 30 15.2 32 15.5"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Arms */}
          <path
            d="M21 33L13 24"
            stroke={STROKE}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M21 33L13 24"
            stroke="#F1F5F9"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="12" cy="22" r="3.2" fill="#FB923C" stroke={STROKE} strokeWidth="2" />
          <path d="M43 33L51 40" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
          <path d="M43 33L51 40" stroke="#F1F5F9" strokeWidth="4" strokeLinecap="round" />
          <circle cx="51" cy="41" r="3.2" fill="#FB923C" stroke={STROKE} strokeWidth="2" />
        </svg>
      );

    case 'ufo':
      return (
        <svg {...svgProps}>
          {/* Beam */}
          <path d="M22 40L14 57H50L42 40H22Z" fill="#22D3EE" opacity="0.3" />
          {/* Antenna */}
          <path d="M32 12V19" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="11" r="2.6" fill="#FACC15" stroke={STROKE} strokeWidth="2" />
          {/* Dome */}
          <path
            d="M19 30C19 21 25 17 32 17C39 17 45 21 45 30"
            fill="#38BDF8"
            stroke={STROKE}
            strokeWidth="2.8"
          />
          <path
            d="M24 25C25 22 27.5 20.5 30 20.5"
            stroke="#E0F2FE"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Saucer */}
          <ellipse cx="32" cy="33" rx="25" ry="9" fill="#E11D48" stroke={STROKE} strokeWidth="2.8" />
          <ellipse cx="32" cy="31" rx="20" ry="5" fill="#F472B6" opacity="0.7" />
          <circle cx="17" cy="35" r="2.2" fill="#FACC15" />
          <circle cx="27" cy="37" r="2.2" fill="#FACC15" />
          <circle cx="37" cy="37" r="2.2" fill="#FACC15" />
          <circle cx="47" cy="35" r="2.2" fill="#FACC15" />
        </svg>
      );

    case 'comet':
      return (
        <svg {...svgProps}>
          <path
            d="M55 9L24 26L38 40L55 9Z"
            fill="#FACC15"
            stroke={STROKE}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M49 15L22 30L34 42L49 15Z"
            fill="#FB923C"
            stroke={STROKE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="42" r="12" fill="#EA580C" stroke={STROKE} strokeWidth="2.8" />
          <circle cx="18" cy="39" r="3.2" fill="#FDBA74" />
          <circle cx="26" cy="46" r="2.2" fill="#9A3412" />
        </svg>
      );

    case 'telescope':
      return (
        <svg {...svgProps}>
          <path
            d="M32 34L20 55M32 34L44 55M32 34V53"
            stroke={STROKE}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M32 34L20 55M32 34L44 55M32 34V53"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g transform="rotate(-30 32 28)">
            <rect
              x="12"
              y="22"
              width="36"
              height="12"
              rx="3"
              fill="#F59E0B"
              stroke={STROKE}
              strokeWidth="2.6"
            />
            <rect
              x="44"
              y="20"
              width="10"
              height="16"
              rx="2"
              fill="#38BDF8"
              stroke={STROKE}
              strokeWidth="2.6"
            />
            <rect
              x="8"
              y="24"
              width="8"
              height="8"
              rx="2"
              fill="#CBD5E1"
              stroke={STROKE}
              strokeWidth="2.4"
            />
          </g>
          <circle cx="32" cy="34" r="4.2" fill="#E2E8F0" stroke={STROKE} strokeWidth="2.2" />
        </svg>
      );

    case 'alien':
      return (
        <svg {...svgProps}>
          <path
            d="M32 54C22 50 12 36 12 25C12 14 21 8 32 8C43 8 52 14 52 25C52 36 42 50 32 54Z"
            fill="#4ADE80"
            stroke={STROKE}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <ellipse
            cx="23"
            cy="28"
            rx="6"
            ry="8.5"
            transform="rotate(-24 23 28)"
            fill="#0F172A"
          />
          <ellipse
            cx="41"
            cy="28"
            rx="6"
            ry="8.5"
            transform="rotate(24 41 28)"
            fill="#0F172A"
          />
          <circle cx="22" cy="24" r="1.8" fill="#E0F2FE" />
          <circle cx="40" cy="24" r="1.8" fill="#E0F2FE" />
          <path d="M28 42C30.5 44 33.5 44 36 42" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'galaxy':
      return (
        <svg {...svgProps}>
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="11"
            transform="rotate(-22 32 32)"
            fill="#8B5CF6"
            fillOpacity="0.35"
            stroke="#A78BFA"
            strokeWidth="2.6"
          />
          <path
            d="M12 39C14 24 30 16 47 22C54 25 56 32 48 39C40 46 21 48 16 37"
            stroke="#38BDF8"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M52 25C49 40 34 48 18 42C11 39 10 31 19 25"
            stroke="#F472B6"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="6.5" fill="#FDE047" stroke={STROKE} strokeWidth="2.2" />
          <circle cx="15" cy="18" r="2" fill="#F1F5F9" />
          <circle cx="51" cy="46" r="2" fill="#38BDF8" />
        </svg>
      );

    case 'dish':
      return (
        <svg {...svgProps}>
          <path d="M22 52H42L36 40H28L22 52Z" fill="#94A3B8" stroke={STROKE} strokeWidth="2.6" strokeLinejoin="round" />
          <path
            d="M16 19C14 33 25 44 39 42L16 19Z"
            fill="#E2E8F0"
            stroke={STROKE}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M27.5 30.5L41 17" stroke={STROKE} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="42" cy="16" r="3.5" fill="#FB923C" stroke={STROKE} strokeWidth="2" />
          <path d="M47 10C51 12 53 16 52 21" stroke="#22D3EE" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M49 5C55 8 58 14 57 22" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'rover':
      return (
        <svg {...svgProps}>
          <path d="M40 28V16" stroke={STROKE} strokeWidth="3" strokeLinecap="round" />
          <rect x="33" y="10" width="15" height="8" rx="2" fill="#22D3EE" stroke={STROKE} strokeWidth="2.4" />
          <rect x="14" y="27" width="36" height="14" rx="5" fill="#F59E0B" stroke={STROKE} strokeWidth="2.8" />
          <rect x="20" y="31" width="14" height="6" rx="2" fill="#38BDF8" stroke={STROKE} strokeWidth="2" />
          <circle cx="19" cy="46" r="6" fill="#64748B" stroke={STROKE} strokeWidth="2.6" />
          <circle cx="32" cy="46" r="6" fill="#64748B" stroke={STROKE} strokeWidth="2.6" />
          <circle cx="45" cy="46" r="6" fill="#64748B" stroke={STROKE} strokeWidth="2.6" />
          <circle cx="19" cy="46" r="2" fill="#E2E8F0" />
          <circle cx="32" cy="46" r="2" fill="#E2E8F0" />
          <circle cx="45" cy="46" r="2" fill="#E2E8F0" />
        </svg>
      );

    case 'helmet':
      return (
        <svg {...svgProps}>
          <circle cx="32" cy="32" r="21" fill="#F1F5F9" stroke={STROKE} strokeWidth="2.8" />
          <rect
            x="16"
            y="21"
            width="32"
            height="22"
            rx="10"
            fill="#1E1B4B"
            stroke={STROKE}
            strokeWidth="2.8"
          />
          <path
            d="M22 27C25 24.5 29 24 33 24.5"
            stroke="#22D3EE"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect x="8" y="28" width="5" height="9" rx="2" fill="#FB923C" stroke={STROKE} strokeWidth="2" />
          <rect x="51" y="28" width="5" height="9" rx="2" fill="#FB923C" stroke={STROKE} strokeWidth="2" />
        </svg>
      );

    case 'station':
      return (
        <svg {...svgProps}>
          <circle cx="32" cy="32" r="19" stroke="#CBD5E1" strokeWidth="6" />
          <circle cx="32" cy="32" r="19" stroke={STROKE} strokeWidth="2" />
          <path d="M13 32H51M32 13V51" stroke={STROKE} strokeWidth="5" strokeLinecap="round" />
          <path d="M13 32H51M32 13V51" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="32" r="7" fill="#38BDF8" stroke={STROKE} strokeWidth="2.6" />
          <circle cx="32" cy="13" r="4" fill="#FACC15" stroke={STROKE} strokeWidth="2.2" />
          <circle cx="51" cy="32" r="4" fill="#FB923C" stroke={STROKE} strokeWidth="2.2" />
          <circle cx="32" cy="51" r="4" fill="#4ADE80" stroke={STROKE} strokeWidth="2.2" />
          <circle cx="13" cy="32" r="4" fill="#22D3EE" stroke={STROKE} strokeWidth="2.2" />
        </svg>
      );

    case 'star':
    default:
      return (
        <svg {...svgProps}>
          <path
            d="M32 8L38.6 22.8L55 24.4L42.8 35.4L46.4 51.4L32 43L17.6 51.4L21.2 35.4L9 24.4L25.4 22.8L32 8Z"
            fill="#FACC15"
            stroke={STROKE}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M32 14L36.2 23.6L46.5 24.6"
            stroke="#FEF9C3"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};
