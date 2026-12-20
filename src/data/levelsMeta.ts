import { LevelInfo } from '../types/game';

export const LEVELS_META: LevelInfo[] = [
  {
    id: 1,
    title: 'Первые следы',
    difficultyLabel: 'Очень просто',
    rankName: 'Ученик тропы',
    description:
      'Базовые понятия о данных, таблицах, типах значений, простых SELECT-запросах, JSON, Python и Git.',
    recommendedMinutes: 20,
  },
  {
    id: 2,
    title: 'Базовый круг (Тест Data Analytics)',
    difficultyLabel: 'Просто',
    rankName: 'Следопыт',
    description:
      'Оригинальный тест из 30 вопросов: основы Hadoop, HDFS, Hive, Spark, SQL (WHERE, RIGHT JOIN), PCA, кросс-валидация, JSON и Git.',
    recommendedMinutes: 30,
    isSourceExam: true,
  },
  {
    id: 3,
    title: 'Ремесло выборки',
    difficultyLabel: 'Легко',
    rankName: 'Хранитель свитков',
    description:
      'Уверенный синтаксис SQL (INNER/LEFT JOIN, COUNT, ORDER BY), основы pandas, метрики ML и работа с ветками Git.',
    recommendedMinutes: 30,
  },
  {
    id: 4,
    title: 'Уверенный стажёр',
    difficultyLabel: 'Ниже среднего',
    rankName: 'Проводник',
    description:
      'Группировки GROUP BY и CASE WHEN, очистка данных в pandas, основы Spark DataFrame и линейные/логистические модели.',
    recommendedMinutes: 30,
  },
  {
    id: 5,
    title: 'Младший аналитик (Junior)',
    difficultyLabel: 'Средне-лёгкий',
    rankName: 'Искатель знаков',
    description:
      'Подзапросы и первые оконные функции, кэширование в Spark, балансировка классов, L1/L2-регуляризация и основы A/B-тестов.',
    recommendedMinutes: 30,
  },
  {
    id: 6,
    title: 'Аналитик-практик (Junior+)',
    difficultyLabel: 'Средний',
    rankName: 'Знаток узоров',
    description:
      'Оконные рамки LAG/LEAD, CTE, оптимизатор Spark Catalyst, отличия Random Forest от бустинга, мощность теста и git rebase.',
    recommendedMinutes: 30,
  },
  {
    id: 7,
    title: 'Испытание степи (Middle)',
    difficultyLabel: 'Выше среднего',
    rankName: 'Мастер переправы',
    description:
      'Shuffle и перекос данных в Spark, партиционирование в Parquet/Hive, индексы и EXPLAIN в SQL, CatBoost/LightGBM и утечки признаков.',
    recommendedMinutes: 35,
  },
  {
    id: 8,
    title: 'Глубины данных (Middle+)',
    difficultyLabel: 'Повышенный',
    rankName: 'Сказитель',
    description:
      'Delta Lake и Iceberg, Spark AQE и управление памятью, математика SHAP, байесовский подход и CUPED в A/B, движки ClickHouse.',
    recommendedMinutes: 35,
  },
  {
    id: 9,
    title: 'Старший аналитик (Senior)',
    difficultyLabel: 'Сложный',
    rankName: 'Старший карты',
    description:
      'Lambda/Kappa-архитектура, Spark Structured Streaming и watermarks, рекурсивные CTE, Transformers и калибровка вероятностей.',
    recommendedMinutes: 40,
  },
  {
    id: 10,
    title: 'Ведущий исследователь (Senior+)',
    difficultyLabel: 'Высокая сложность',
    rankName: 'Хранитель перевала',
    description:
      'Оптимизация Spark на петабайтах (Tungsten, OOM), SRM и поправки на множественное тестирование, uplift-модели и MPP-распределение.',
    recommendedMinutes: 40,
  },
  {
    id: 11,
    title: 'Архитектор систем (Staff)',
    difficultyLabel: 'Очень высокая сложность',
    rankName: 'Повелитель ветров',
    description:
      'Внутреннее устройство LSM-деревьев и форматов Parquet, консенсус Raft, MLOps-мониторинг дрейфа (PSI/KS) и квантизация моделей.',
    recommendedMinutes: 45,
  },
  {
    id: 12,
    title: 'Вершина Белухи (Principal)',
    difficultyLabel: 'Очень сложно',
    rankName: 'Легенда десяти земель',
    description:
      'Предельный уровень: математика градиентного бустинга, FlashAttention и ZeRO/FSDP, Snapshot Isolation, Double ML и тонкие edge-cases SQL.',
    recommendedMinutes: 45,
  },
  {
    id: 13,
    title: 'Собеседование DS/ML',
    difficultyLabel: 'Интервью',
    rankName: 'Готов к офферу',
    description:
      'Целевой тренажёр к собеседованию: датасеты и разметка, GridSearchCV, продакшен и дрейф, LLM-as-a-judge, мат. моделирование, ETL/Airflow/Docker, Spark, SQL, Pandas и A/B-тесты.',
    recommendedMinutes: 35,
  },
];

export const LEVEL_META_MAP: Record<number, LevelInfo> = Object.fromEntries(
  LEVELS_META.map((l) => [l.id, l])
);
