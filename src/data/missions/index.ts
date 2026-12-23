import {
  CompetencyDescriptor,
  MissionDefinition,
  MissionId,
} from '../../types/missions';
import { M1_PYTHON_PYTORCH } from './m1PythonPytorch';
import { M2_ASR_SPEECH } from './m2AsrSpeech';
import { M3_REINFORCEMENT_LEARNING } from './m3ReinforcementLearning';
import { M4_DISTRIBUTED } from './m4Distributed';
import { M5_DATABASES } from './m5Databases';
import { M6_BACKEND_API } from './m6BackendApi';
import { M7_LLM_AI } from './m7LlmAi';
import { M8_ENGINEERING } from './m8Engineering';

export const MISSIONS: MissionDefinition[] = [
  M1_PYTHON_PYTORCH,
  M2_ASR_SPEECH,
  M3_REINFORCEMENT_LEARNING,
  M4_DISTRIBUTED,
  M5_DATABASES,
  M6_BACKEND_API,
  M7_LLM_AI,
  M8_ENGINEERING,
];

export const MISSION_MAP: Record<MissionId, MissionDefinition> = Object.fromEntries(
  MISSIONS.map((m) => [m.id, m])
) as Record<MissionId, MissionDefinition>;

export const TOTAL_MISSION_TASKS = MISSIONS.reduce((sum, m) => sum + m.tasks.length, 0);

/**
 * Strictly separated priority category 1: ОБЯЗАТЕЛЬНЫЕ КОМПЕТЕНЦИИ (10)
 */
export const REQUIRED_COMPETENCIES: CompetencyDescriptor[] = [
  {
    id: 'python_pytorch',
    priority: 'required',
    label: 'Python и PyTorch',
    shortLabel: 'Python и PyTorch',
    description: 'Структуры данных, классы, скрипты, тензоры, цикл обучения и DataLoader.',
    missionIds: ['m1_python_pytorch'],
  },
  {
    id: 'asr_basics',
    priority: 'required',
    label: 'ASR и основы обучения моделей',
    shortLabel: 'ASR и основы',
    description: 'WER, базовые ограничения CE/CTC, on-policy постановка и мониторинг деградации.',
    missionIds: ['m2_asr_speech'],
  },
  {
    id: 'policy_gradient',
    priority: 'required',
    label: 'Понимание Policy Gradient',
    shortLabel: 'Policy Gradient',
    description: 'REINFORCE, baseline, PPO clipping, on-policy vs off-policy и оценка RL.',
    missionIds: ['m3_rl', 'm2_asr_speech'],
  },
  {
    id: 'distributed_training',
    priority: 'required',
    label: 'Распределённое обучение',
    shortLabel: 'Distributed GPU',
    description: 'DDP, FSDP, AllReduce, mixed precision, оптимизация памяти и GPU-узкие места.',
    missionIds: ['m4_distributed', 'm3_rl'],
  },
  {
    id: 'python_fastapi',
    priority: 'required',
    label: 'Python и FastAPI',
    shortLabel: 'Python / FastAPI',
    description: 'REST API, Pydantic-валидация, асинхронный I/O, интеграция внешних API и обработка ошибок.',
    missionIds: ['m6_backend_api', 'm7_llm_ai', 'm8_engineering'],
  },
  {
    id: 'sql_postgres',
    priority: 'required',
    label: 'SQL и PostgreSQL',
    shortLabel: 'SQL и PostgreSQL',
    description: 'SELECT, JOIN, GROUP BY, агрегации, оконные выборки, индексы и безопасный доступ из API.',
    missionIds: ['m5_databases', 'm6_backend_api', 'm8_engineering'],
  },
  {
    id: 'git',
    priority: 'required',
    label: 'Git и SDD-процесс',
    shortLabel: 'Git / PR / SDD',
    description: 'Ветки, коммиты, merge vs rebase, Pull Request, Code Review и спецификации (SDD).',
    missionIds: ['m8_engineering'],
  },
  {
    id: 'pytest',
    priority: 'required',
    label: 'pytest (unit и интеграционные тесты)',
    shortLabel: 'pytest',
    description: 'Параметризация, фикстуры, dependency overrides и проверка API/граничных случаев.',
    missionIds: ['m8_engineering'],
  },
  {
    id: 'docker',
    priority: 'required',
    label: 'Docker и docker-compose',
    shortLabel: 'Docker',
    description: 'Кэширование слоёв Dockerfile, volumes, healthcheck и воспроизводимый запуск стека.',
    missionIds: ['m8_engineering'],
  },
  {
    id: 'llm_tools',
    priority: 'required',
    label: 'Работа с LLM и AI-инструментами',
    shortLabel: 'LLM и AI-инструменты',
    description: '2+ AI-инструмента, выбор модели (цена/скорость/контекст/русский/код), MVP и structured output.',
    missionIds: ['m7_llm_ai', 'm6_backend_api'],
  },
];

/**
 * Strictly separated priority category 2: ДОПОЛНИТЕЛЬНЫЕ ПРЕИМУЩЕСТВА (8)
 */
export const BONUS_COMPETENCIES: CompetencyDescriptor[] = [
  {
    id: 'verl',
    priority: 'bonus',
    label: 'Опыт с verl',
    shortLabel: 'verl',
    description: 'Архитектура HybridFlow, распределённый rollout и синхронизация весов.',
    missionIds: ['m3_rl'],
  },
  {
    id: 'trl',
    priority: 'bonus',
    label: 'Опыт с TRL',
    shortLabel: 'TRL',
    description: 'Post-training пайплайны SFT, DPO, PPO и GRPO в экосистеме Hugging Face.',
    missionIds: ['m3_rl'],
  },
  {
    id: 'vllm',
    priority: 'bonus',
    label: 'Опыт с vLLM',
    shortLabel: 'vLLM',
    description: 'PagedAttention, continuous batching и оптимизация throughput.',
    missionIds: ['m4_distributed'],
  },
  {
    id: 'sglang',
    priority: 'bonus',
    label: 'Опыт с SGLang',
    shortLabel: 'SGLang',
    description: 'RadixAttention, переиспользование префиксов и быстрый структурированный вывод.',
    missionIds: ['m4_distributed'],
  },
  {
    id: 'asr_prod',
    priority: 'bonus',
    label: 'Продвинутый опыт с ASR',
    shortLabel: 'ASR prod & biasing',
    description: 'Контекстный biasing, WER-подобные награды, дистракторы и перенос на prod checkpoint.',
    missionIds: ['m2_asr_speech'],
  },
  {
    id: 'vector_dbs',
    priority: 'bonus',
    label: 'Векторные БД (Pinecone, Qdrant, Weaviate, Milvus, pgvector)',
    shortLabel: 'Vector DB',
    description: 'Embeddings, HNSW-индексация, фильтрация метаданных и выбор базы под задачу.',
    missionIds: ['m5_databases', 'm7_llm_ai'],
  },
  {
    id: 'rlhf_practice',
    priority: 'bonus',
    label: 'Практический опыт RLHF',
    shortLabel: 'RLHF',
    description: 'SFT → Reward Model → PPO/GRPO, KL-штраф и защита от reward hacking.',
    missionIds: ['m3_rl', 'm2_asr_speech'],
  },
  {
    id: 'ai_agents',
    priority: 'bonus',
    label: 'Разработка AI-агентов',
    shortLabel: 'AI-агенты',
    description: 'Выбор между workflow и агентом, tool calling и защита от prompt injection.',
    missionIds: ['m7_llm_ai'],
  },
];
