import { MissionDefinition } from '../../types/missions';

export const M6_BACKEND_API: MissionDefinition = {
  id: 'm6_backend_api',
  number: 6,
  title: 'Backend и API (FastAPI)',
  shortTitle: 'Backend & FastAPI',
  planetName: 'Шлюз Орбита-6',
  celestialType: 'api_relay',
  icon: 'satellite',
  accentHex: '#FBBF24',
  secondaryHex: '#FB923C',
  orbitRx: 455,
  orbitRy: 215,
  orbitAngleDeg: 332,
  estimatedMinutes: 14,
  description:
    'Разработка REST API на Python FastAPI: эндпоинты, Pydantic-валидация, интеграция внешних API, асинхронное взаимодействие с PostgreSQL, обработка ошибок и архитектурные кейсы.',
  focusAreas: [
    'REST API и семантика HTTP-методов/кодов',
    'Python FastAPI, эндпоинты и Pydantic',
    'Интеграция внешних API и PostgreSQL',
    'Обработка ошибок и проектирование сервиса',
  ],
  tasks: [
    {
      id: 'm6_t1',
      missionId: 'm6_backend_api',
      order: 1,
      title: 'Выбор HTTP-методов и кодов ответа REST API',
      format: 'single',
      dimension: 'theory',
      priority: 'required',
      difficulty: 1,
      skillTags: ['python_fastapi'],
      prompt: 'Какой HTTP-метод и код ответа лучше всего подходят для создания нового документа через REST API `POST /api/v1/documents`?',
      options: [
        'GET и 200 OK',
        'POST и 201 Created (при ошибке валидации входных данных — 422 Unprocessable Entity или 400 Bad Request)',
        'DELETE и 404 Not Found',
        'POST и 200 OK даже если база данных недоступна',
      ],
      correctIndices: [1],
      explanation:
        'POST используется для создания ресурсов (201 Created). Ошибки клиента — 4xx (`400`, `401`, `403`, `404`, `409`, `422`), ошибки сервера — 5xx (`500`, `502`, `503`). Всегда возвращать `200 OK` — антипаттерн.',
      deepDiveTopic: 'Контракты REST API: методы (GET/POST/PUT/PATCH/DELETE) и статусы 2xx/4xx/5xx',
      recommendation: 'Согласуйте единую схему ошибок (`code`, `message`, `request_id`) для всех эндпоинтов с первого дня.',
    },
    {
      id: 'm6_t2',
      missionId: 'm6_backend_api',
      order: 2,
      title: 'Валидация входных данных в FastAPI (Pydantic)',
      format: 'code_analysis',
      dimension: 'practice',
      priority: 'required',
      difficulty: 1,
      skillTags: ['python_fastapi'],
      prompt: 'Что вернёт FastAPI, если клиент отправит `{ "text": "", "top_k": 500 }` на этот эндпоинт?',
      codeLanguage: 'python',
      codeSnippet: `from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()

class SearchRequest(BaseModel):
    text: str = Field(min_length=2, max_length=2000)
    top_k: int = Field(default=5, ge=1, le=50)

@app.post("/search")
async def search(payload: SearchRequest):
    return {"query": payload.text, "limit": payload.top_k}`,
      options: [
        '200 OK и автоматически обрежет `top_k` до 50',
        '422 Unprocessable Entity с подробным описанием нарушенных ограничений для `text` и `top_k`',
        '500 Internal Server Error',
        'Зависнет в бесконечном цикле',
      ],
      correctIndices: [1],
      explanation:
        'FastAPI автоматически валидирует тело запроса по схеме Pydantic до входа в функцию. Нарушение `min_length=2` и `le=50` возвращает HTTP `422` с точным списком ошибок и попадает в OpenAPI/Swagger документацию.',
      deepDiveTopic: 'Pydantic v2 в FastAPI: схемы запросов/ответов, Field, validators',
      recommendation: 'Всегда разделяйте Pydantic-схемы входа (`Create`), выхода (`Response`, без паролей/секретов!) и модели БД.',
    },
    {
      id: 'm6_t3',
      missionId: 'm6_backend_api',
      order: 3,
      title: 'Блокирующий вызов внутри async def в FastAPI',
      format: 'code_analysis',
      dimension: 'engineering',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_fastapi'],
      prompt: 'Эндпоинт объявлен как `async def`. Почему под нагрузкой из 30 пользователей весь API начинает отвечать по 15 секунд?',
      codeLanguage: 'python',
      codeSnippet: `import requests
from fastapi import FastAPI

app = FastAPI()

@app.post("/summarize")
async def summarize(text: str):
    r = requests.post("https://llm-api.internal/generate", json={"text": text})
    return r.json()`,
      options: [
        'Синхронный `requests.post` блокирует event loop (цикл событий asyncio), поэтому все остальные запросы ждут его завершения; нужно использовать `httpx.AsyncClient` с таймаутом (или сделать функцию обычной `def`)',
        'В FastAPI запрещено использовать `POST` для строк',
        'Ошибка в названии переменной `r`',
        'Нужно удалить `json=` и передавать текст в заголовке `Cookie`',
      ],
      correctIndices: [0],
      explanation:
        'Внутри `async def` синхронный I/O (`requests`, `time.sleep`, синхронный SQL) замораживает весь поток event loop! Правильно использовать `httpx.AsyncClient(timeout=...)` или выносить тяжёлый/синхронный код в `def` (пул потоков) либо фоновую очередь.',
      deepDiveTopic: 'Асинхронность в FastAPI: event loop, httpx.AsyncClient, блокирующий I/O',
      recommendation: 'Проверяйте, чтобы в `async def` не попадали `requests`, `time.sleep`, синхронные драйверы БД и тяжёлый CPU-код.',
    },
    {
      id: 'm6_t4',
      missionId: 'm6_backend_api',
      order: 4,
      title: 'Надёжная интеграция внешних AI/HTTP API',
      format: 'multi',
      dimension: 'engineering',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_fastapi'],
      isMultiSelect: true,
      prompt: 'Ваш FastAPI-сервис вызывает внешний LLM API или платёжный шлюз. Какие меры обязательны для надёжной работы?',
      options: [
        'Явные таймауты (connect/read timeout), чтобы подвисший внешний сервис не исчерпал все воркеры',
        'Повторы (retry) с экспоненциальной паузой и jitter (случайным разбросом) только для временных ошибок (`429`, `502`, `503`, `504`)',
        'Хранить API-ключи в переменных окружения / secret manager, а не коммитить их в Git',
        'Отправлять сырые внутренние stack trace (трассировки исключений) с паролями пользователю в ответе 500',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Таймауты + ограниченные retry с backoff (и осторожность с неидемпотентными POST-операциями) + защита секретов через `.env`/env vars — база production backend. Внутренние трассировки логируются на сервере, а клиенту отдаётся безопасное сообщение с `request_id`.',
      deepDiveTopic: 'Отказоустойчивая интеграция API: timeouts, retries, backoff, circuit breaker, секреты',
      recommendation: 'Используйте один переиспользуемый `httpx.AsyncClient` на всё приложение (через `lifespan`), а не создавайте клиент на каждый запрос.',
    },
    {
      id: 'm6_t5',
      missionId: 'm6_backend_api',
      order: 5,
      title: 'Безопасная работа с PostgreSQL из FastAPI',
      format: 'multi',
      dimension: 'practice',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_fastapi', 'sql_postgres'],
      isMultiSelect: true,
      prompt: 'Какие практики работы с PostgreSQL в FastAPI обязательны в продакшене?',
      options: [
        'Параметризованные запросы или ORM (SQLAlchemy 2.0 / asyncpg) вместо f-строк (`f"SELECT ... {user_input}"`) для защиты от SQL-инъекций',
        'Пул соединений (connection pool) и выдача сессии на запрос через `Depends(get_db)` с гарантированным закрытием',
        'Управлять изменениями схемы таблиц через миграции (например, Alembic), а не ручным редактированием в проде',
        'Открывать новое TCP-соединение с БД без закрытия и хранить пароль БД прямо в `main.py`',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Параметризация полностью закрывает SQL-инъекции, пул соединений (`pool_size`, `max_overflow`) бережёт ресурсы PostgreSQL, а Alembic делает эволюцию схемы предсказуемой и откатываемой.',
      deepDiveTopic: 'FastAPI + SQLAlchemy 2.0 (async) + Alembic + connection pooling',
      recommendation: 'Настройте health-эндпоинты `/health/live` (процесс жив) и `/health/ready` (доступен PostgreSQL/зависимости).',
    },
    {
      id: 'm6_t6',
      missionId: 'm6_backend_api',
      order: 6,
      title: 'Обработка ошибок и исключений FastAPI',
      format: 'single',
      dimension: 'practice',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_fastapi'],
      prompt: 'Запрос `GET /users/999` не находит пользователя в базе. Как корректно обработать ситуацию в FastAPI?',
      options: [
        'Вернуть `null` со статусом `200 OK`',
        'Выбросить `HTTPException(status_code=404, detail="Пользователь не найден")` (или доменную ошибку, перехваченную централизованным `exception_handler`)',
        'Завершить процесс сервера через `sys.exit(1)`',
        'Повторять `SELECT` в бесконечном цикле, пока пользователь не появится',
      ],
      correctIndices: [1],
      explanation:
        'Чистый контракт использует доменные исключения в сервисном слое, а слой API (router / exception handler) преобразует их в правильный HTTP-код (`404`, `409`, `422`, `502`, `503`) и аккуратный JSON-ответ.',
      deepDiveTopic: 'Слоистая архитектура FastAPI: router → service → repository + exception handlers',
      recommendation: 'Не тяните `HTTPException` глубоко в бизнес-логику — тогда сервисы легче переиспользовать в CLI, Celery и тестах.',
    },
    {
      id: 'm6_t7',
      missionId: 'm6_backend_api',
      order: 7,
      title: 'Защита от дублирования платных/тяжёлых операций',
      format: 'scenario',
      dimension: 'architecture',
      priority: 'required',
      difficulty: 3,
      skillTags: ['python_fastapi'],
      prompt:
        'Пользователь нажал «Расшифровать аудио (30 минут)». Из-за плохой сети браузер оборвал соединение и повторил `POST /transcribe`. Как спроектировать API, чтобы задача не запустилась и не тарифицировалась дважды?',
      options: [
        'Принимать заголовок `Idempotency-Key`, возвращать `202 Accepted` с `job_id` (асинхронная очередь) и отдавать статус/результат через `GET /jobs/{job_id}`',
        'Держать HTTP-соединение открытым 30 минут без таймаута',
        'Запретить пользователям отправлять файлы больше 10 КБ',
        'Игнорировать все ошибки сети на клиенте',
      ],
      correctIndices: [0],
      explanation:
        'Длинные ML/ASR-задачи нельзя выполнять синхронно внутри HTTP-запроса: они рвутся по таймауту. Паттерн `202 Accepted` + `job_id` + фоновый воркер + `Idempotency-Key` делает API надёжным и предсказуемым.',
      deepDiveTopic: 'Асинхронные ML API: 202 Accepted, job polling/webhooks, idempotency key',
      recommendation: 'Валидируйте длительность/размер/тип файла до постановки задачи в очередь и ставьте rate limit на пользователя.',
    },
    {
      id: 'm6_t8',
      missionId: 'm6_backend_api',
      order: 8,
      title: 'Безопасность API при работе с загружаемыми файлами и CORS',
      format: 'multi',
      dimension: 'engineering',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_fastapi'],
      isMultiSelect: true,
      prompt: 'Какие меры безопасности обязательны для публичного FastAPI-сервиса?',
      options: [
        'Ограничивать размер загружаемых файлов и проверять допустимые форматы/MIME-типы',
        'Указывать конкретный список разрешённых доменов в CORS вместо бездумного `*` с `allow_credentials=True`',
        'Ограничивать частоту запросов (rate limiting) и проверять авторизацию (JWT/API key) на защищённых роутах',
        'Собирать имя файла на диске напрямую из пользовательского поля `file.filename` без очистки (`../../etc/passwd`)',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Использование сырого `file.filename` открывает уязвимость Path Traversal (запись файлов за пределы нужной папки). Генерируйте имена через UUID и ограничивайте размер, формат, CORS и частоту запросов.',
      deepDiveTopic: 'Безопасность FastAPI: CORS, rate limit, upload validation, JWT/OAuth2, Path Traversal',
      recommendation: 'Проведите базовый чек безопасности перед выкладкой любого публичного эндпоинта.',
    },
    {
      id: 'm6_t9',
      missionId: 'm6_backend_api',
      order: 9,
      title: 'Архитектурный кейс: проектирование API для AI-ассистента с БД',
      format: 'architecture_case',
      dimension: 'architecture',
      priority: 'required',
      difficulty: 3,
      skillTags: ['python_fastapi', 'sql_postgres', 'llm_tools'],
      caseContext:
        'Нужно спроектировать REST API на FastAPI для внутреннего AI-помощника: пользователи загружают документы, задают вопросы, получают ответ со ссылками на источники и сохраняют историю диалогов в PostgreSQL.',
      prompt: 'Какой набор эндпоинтов и слоёв является самым чистым и масштабируемым?',
      options: [
        'Один гигантский эндпоинт `GET /do_everything?action=...` с raw SQL прямо внутри функции роутера',
        'Ресурсный API: `POST /api/v1/documents`, `POST /api/v1/chats/{id}/messages`, `GET /api/v1/chats/{id}`, `GET /health/ready`; чёткое разделение `api/` (схемы и роуты), `services/` (RAG/LLM-логика), `repositories/` (PostgreSQL) и `clients/` (внешний LLM API)',
        'Писать историю диалогов в глобальную Python-переменную `messages = []`',
        'Отдавать ключ OpenAI/LLM прямо в ответе `/config`, чтобы браузер сам дёргал платный API',
      ],
      correctIndices: [1],
      rubricItems: [
        { id: 'api_1', label: 'Версионирование API (`/api/v1/...`) и строгие Pydantic-схемы запроса/ответа', isKey: true },
        { id: 'api_2', label: 'Слоистая структура: routers / schemas / services / repositories / external clients', isKey: true },
        { id: 'api_3', label: 'Хранение истории и статусов документов в PostgreSQL + миграции Alembic', isKey: true },
        { id: 'api_4', label: 'API-ключи только на сервере, структурированное логирование и request_id', isKey: true },
        { id: 'api_5', label: 'Хранить состояние пользователей в глобальном списке в оперативной памяти', isKey: false },
      ],
      notePrompt: 'Перечислите поля ответа `POST /api/v1/chats/{id}/messages` (включая ссылки на источники и обработку ошибок):',
      explanation:
        'Ресурсная структура API и разделение слоёв позволяют легко менять LLM-провайдера, тестировать бизнес-логику без реальной БД и масштабировать сервис в несколько воркеров без потери состояния.',
      deepDiveTopic: 'Clean/Layered Architecture в FastAPI + OpenAPI контракты',
      recommendation: 'Перед написанием кода зафиксируйте контракт API (маршруты, схемы входа/выхода, коды ошибок) — это основа SDD.',
    },
    {
      id: 'm6_t10',
      missionId: 'm6_backend_api',
      order: 10,
      title: 'Пагинация и производительность списочных эндпоинтов',
      format: 'single',
      dimension: 'engineering',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_fastapi', 'sql_postgres'],
      prompt: 'Эндпоинт `GET /api/v1/logs` начал отдавать 100 000 записей одним JSON и падать по памяти. Как правильно исправить проблему?',
      options: [
        'Добавить обязательную пагинацию с разумным `limit` по умолчанию и максимумом (`le=100`); для больших лент предпочесть cursor/keyset pagination (`WHERE id < :cursor ORDER BY id DESC LIMIT :limit`) вместо глубокого `OFFSET 100000`',
        'Упаковать весь JSON в ZIP и всё равно отправлять все 100 000 строк',
        'Увеличить RAM контейнера до 128 ГБ без изменения API',
        'Убрать сортировку `ORDER BY` и отдавать случайные строки',
      ],
      correctIndices: [0],
      explanation:
        'Глубокий `OFFSET 100000` заставляет PostgreSQL прочитать и выбросить 100 000 строк. Keyset/cursor pagination работает по индексу мгновенно на любой глубине и защищает память API.',
      deepDiveTopic: 'Offset vs Keyset (Cursor) Pagination в REST API и PostgreSQL',
      recommendation: 'Никогда не делайте `SELECT *` без `LIMIT` в публичных списочных эндпоинтах.',
    },
  ],
};
