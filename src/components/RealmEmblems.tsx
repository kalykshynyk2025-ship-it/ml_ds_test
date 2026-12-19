import React from 'react';
import { RealmId } from '../types/game';

interface RealmEmblemProps {
  realmId: RealmId;
  color?: string;
  size?: number;
  className?: string;
}

export const RealmEmblem: React.FC<RealmEmblemProps> = ({
  realmId,
  color = 'currentColor',
  size = 44,
  className = '',
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className,
    'aria-hidden': true as const,
  };

  switch (realmId) {
    // Марийцы: Священное древо и ромбовидный узор вышивки (Кӱсото)
    case 'mari':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" stroke={color} strokeWidth="1.5" strokeOpacity="0.25" />
          <path d="M32 8 L48 24 L32 40 L16 24 Z" stroke={color} strokeWidth="2" />
          <path d="M32 24 L48 40 L32 56 L16 40 Z" stroke={color} strokeWidth="2" />
          <path d="M32 14 V50 M18 32 H46" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M25 18 L32 25 L39 18 M25 46 L32 39 L39 46" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="32" cy="32" r="3" fill={color} />
        </svg>
      );

    // Хакасы: Степная стела и солярный знак бубна Тӱӱр
    case 'khakas':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="27" stroke={color} strokeWidth="2" />
          <circle cx="32" cy="32" r="17" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="32" cy="32" r="8" stroke={color} strokeWidth="2" />
          <path
            d="M32 5 V15 M32 49 V59 M5 32 H15 M49 32 H59 M13 13 L20 20 M44 44 L51 51 M51 13 L44 20 M20 44 L13 51"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="2.5" fill={color} />
        </svg>
      );

    // Алтайцы: Орнамент «Кочкор» (бараньи рога) и вершина Кадын-Бажы
    case 'altai':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" stroke={color} strokeWidth="1.5" strokeOpacity="0.25" />
          <path
            d="M14 44 L32 16 L50 44 Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M32 25 C25 25 22 31 26 35 C28 37 31 35 30 33 M32 25 C39 25 42 31 38 35 C36 37 33 35 34 33"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M12 49 H52" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="32" cy="11" r="2.2" fill={color} />
        </svg>
      );

    // Русские: Восьмилучевая солнечная розетка и оберег Сирин
    case 'russian':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="28" stroke={color} strokeWidth="1.8" />
          <circle cx="32" cy="32" r="21" stroke={color} strokeWidth="1.2" strokeOpacity="0.5" />
          <path
            d="M32 10 L36.5 27.5 L54 32 L36.5 36.5 L32 54 L27.5 36.5 L10 32 L27.5 27.5 Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M17 17 L28 28 M47 17 L36 28 M17 47 L28 36 M47 47 L36 36"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="3.5" fill={color} />
        </svg>
      );

    // Тувинцы: Знак равновесия и перевал Оваа / Хей-Аът
    case 'tuvan':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="28" stroke={color} strokeWidth="1.8" />
          <path
            d="M20 46 L32 16 L44 46"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M16 46 H48 M23 36 H41 M27 27 H37" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M22 14 C26 10 38 10 42 14"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="32" cy="10" r="2.2" fill={color} />
        </svg>
      );

    // Коми: Пермский звериный стиль и солярный щит Перы-богатыря
    case 'komi':
      return (
        <svg {...common}>
          <rect
            x="11"
            y="11"
            width="42"
            height="42"
            rx="4"
            transform="rotate(45 32 32)"
            stroke={color}
            strokeWidth="1.8"
          />
          <path
            d="M22 24 L32 14 L42 24 L37 34 L44 42 L32 50 L20 42 L27 34 Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="4" stroke={color} strokeWidth="1.8" />
          <path d="M14 32 H22 M42 32 H50" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // Башкиры: Родовая тамга и крылья Акбузата
    case 'bashkir':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="28" stroke={color} strokeWidth="1.5" strokeOpacity="0.25" />
          <path
            d="M32 11 V52 M15 24 C20 18 26 20 32 28 C38 20 44 18 49 24"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M17 34 C22 30 27 32 32 38 C37 32 42 30 47 34"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M23 48 L32 42 L41 48" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="11" r="2.5" fill={color} />
        </svg>
      );

    // Кумыки: Кавказская восьмиконечная звезда-вязь
    case 'kumyk':
      return (
        <svg {...common}>
          <rect x="14" y="14" width="36" height="36" stroke={color} strokeWidth="1.8" />
          <rect
            x="14"
            y="14"
            width="36"
            height="36"
            transform="rotate(45 32 32)"
            stroke={color}
            strokeWidth="1.8"
          />
          <circle cx="32" cy="32" r="10" stroke={color} strokeWidth="1.6" />
          <circle cx="32" cy="32" r="3" fill={color} />
        </svg>
      );

    // Осетины: Трёхлучевой солярный вихрь (три священных стихии Нартов)
    case 'ossetian':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="27" stroke={color} strokeWidth="2" />
          <circle cx="32" cy="32" r="5" stroke={color} strokeWidth="1.8" />
          <path
            d="M32 27 C32 18 39 11 45 13 M36.3 34.5 C44 39 46 48 41 52 M27.7 34.5 C20 39 14 36 13 30"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M32 9 V15 M52 43 L47 40 M12 43 L17 40"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    // Буряты: Узел бесконечности «Улзы»
    case 'buryat':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" stroke={color} strokeWidth="1.5" strokeOpacity="0.25" />
          <path
            d="M22 20 H42 V44 H22 Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M14 28 H50 V36 H14 Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M28 13 H36 V51 H28 Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="2.5" fill={color} />
        </svg>
      );
  }
};
