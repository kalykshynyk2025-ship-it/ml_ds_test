import { MissionDefinition } from '../../types/missions';

export const M1_PYTHON_PYTORCH: MissionDefinition = {
  id: 'm1_python_pytorch',
  number: 1,
  title: 'Python и PyTorch',
  shortTitle: 'Python & PyTorch',
  planetName: 'Тензория',
  celestialType: 'python_world',
  icon: 'planetBlue',
  accentHex: '#38BDF8',
  secondaryHex: '#22D3EE',
  orbitRx: 170,
  orbitRy: 86,
  orbitAngleDeg: 212,
  estimatedMinutes: 14,
  description:
    'Проверка уверенного владения Python (функции, классы, структуры данных, скрипты) и основ PyTorch: тензоры, автодифференцирование, Dataset/DataLoader и цикл обучения.',
  focusAreas: [
    'Функции, классы и ловушки Python',
    'Скрипты и структуры данных',
    'Тензоры PyTorch и broadcasting (расширение размерностей)',
    'Цикл обучения, eval/no_grad и DataLoader',
  ],
  tasks: [
    {
      id: 'm1_t1',
      missionId: 'm1_python_pytorch',
      order: 1,
      title: 'Выбор структуры данных для быстрого поиска',
      format: 'single',
      dimension: 'theory',
      priority: 'required',
      difficulty: 1,
      skillTags: ['python_pytorch'],
      prompt:
        'В скрипте предобработки нужно 5 миллионов раз проверять, входит ли ID пользователя в список из 100 тысяч заблокированных ID. Какую структуру данных Python лучше выбрать для проверки `user_id in blocked`?',
      options: [
        'list (список) — он всегда быстрее по памяти и поиску',
        'set (множество) — поиск в среднем за O(1) благодаря хеш-таблице',
        'tuple (кортеж) — так как он неизменяемый, поиск идёт за O(1)',
        'Обычный str (строку) через запятую',
      ],
      correctIndices: [1],
      explanation:
        'В `list` и `tuple` оператор `in` выполняет линейный перебор O(n). В `set` (множество) проверка вхождения выполняется за среднее время O(1) за счёт хеш-таблицы, что ускоряет обработку миллионов записей в тысячи раз.',
      deepDiveTopic: 'Сложность операций в структурах данных Python (list, tuple, set, dict)',
      recommendation: 'Повторите Big-O (оценку сложности) базовых коллекций Python и используйте set/dict для проверок принадлежности.',
    },
    {
      id: 'm1_t2',
      missionId: 'm1_python_pytorch',
      order: 2,
      title: 'Ловушка изменяемого аргумента по умолчанию',
      format: 'code_analysis',
      dimension: 'practice',
      priority: 'required',
      difficulty: 1,
      skillTags: ['python_pytorch'],
      prompt: 'Что выведет этот фрагмент Python-кода?',
      codeLanguage: 'python',
      codeSnippet: `def append_metric(value, history=[]):
    history.append(value)
    return history

a = append_metric(0.81)
b = append_metric(0.87)
print(b)`,
      options: [
        '[0.87]',
        '[0.81, 0.87]',
        'Ошибку TypeError',
        '[0.81]',
      ],
      correctIndices: [1],
      explanation:
        'Значение по умолчанию `history=[]` создаётся один раз при определении функции, а не при каждом вызове. Поэтому оба вызова изменяют один и тот же список. Правильный шаблон: `history: list[float] | None = None` и `if history is None: history = []`.',
      deepDiveTopic: 'Область видимости и mutable default arguments (изменяемые аргументы по умолчанию)',
      recommendation: 'Всегда используйте `None` как значение по умолчанию для списков, словарей и множеств в сигнатурах функций.',
    },
    {
      id: 'm1_t3',
      missionId: 'm1_python_pytorch',
      order: 3,
      title: 'Практика создания классов и датаклассов',
      format: 'multi',
      dimension: 'practice',
      priority: 'required',
      difficulty: 1,
      skillTags: ['python_pytorch'],
      isMultiSelect: true,
      prompt:
        'Выберите ВСЕ верные утверждения о `@dataclass` и классах в Python для хранения конфигурации ML-эксперимента:',
      options: [
        '@dataclass автоматически генерирует __init__, __repr__ и __eq__',
        'Для изменяемых полей (например, list) нужно использовать field(default_factory=list)',
        '@dataclass запрещает добавлять методы внутрь класса',
        'Параметр frozen=True делает экземпляр защищённым от случайной перезаписи полей',
      ],
      correctIndices: [0, 1, 3],
      explanation:
        '`@dataclass` экономит шаблонный код, позволяет добавлять любые методы и валидацию (`__post_init__`), а `default_factory` спасает от общего списка между экземплярами. `frozen=True` полезен для неизменяемых конфигов.',
      deepDiveTopic: 'ООП в Python: dataclass, typing, __post_init__',
      recommendation: 'Оформляйте конфиги обучения через `@dataclass(frozen=True)` или Pydantic вместо нетипизированных словарей.',
    },
    {
      id: 'm1_t4',
      missionId: 'm1_python_pytorch',
      order: 4,
      title: 'Надёжный Python-скрипт обработки файлов',
      format: 'multi',
      dimension: 'engineering',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_pytorch'],
      isMultiSelect: true,
      prompt:
        'Вы пишете CLI-скрипт (консольный скрипт) на Python для подготовки 15 ГБ JSONL-файлов. Какие практики действительно обязательны?',
      options: [
        'Читать файл построчно через контекстный менеджер `with open(...)` или генератор, не загружая весь файл в RAM',
        'Передавать пути и параметры через `argparse` или `typer` вместо хардкода путей в коде',
        'Использовать `except: pass`, чтобы скрипт никогда не падал на битых строках',
        'Логировать количество обработанных и пропущенных строк через модуль `logging`',
      ],
      correctIndices: [0, 1, 3],
      explanation:
        'Потоковое чтение экономит память, CLI-параметры делают скрипт переносимым, а `logging` позволяет видеть прогресс и ошибки. Молчаливый `except: pass` прячет баги и тихо портит датасет.',
      deepDiveTopic: 'Production-скрипты на Python: генераторы, argparse, logging, pathlib',
      recommendation: 'Откажитесь от `print` и `except: pass` в пайплайнах в пользу явных исключений, `logging` и `pathlib.Path`.',
    },
    {
      id: 'm1_t5',
      missionId: 'm1_python_pytorch',
      order: 5,
      title: 'Формы тензоров (shapes) и broadcasting в PyTorch',
      format: 'code_analysis',
      dimension: 'theory',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_pytorch'],
      prompt: 'Какая итоговая форма (shape) будет у тензора `out`?',
      codeLanguage: 'python',
      codeSnippet: `import torch

x = torch.randn(8, 128, 64)   # [batch, seq_len, hidden]
bias = torch.randn(64)
mask = torch.ones(8, 128, 1)

out = (x + bias) * mask
print(out.shape)`,
      options: [
        'torch.Size([8, 128, 64])',
        'torch.Size([8, 128, 128])',
        'RuntimeError: размеры не совпадают',
        'torch.Size([64, 128, 8])',
      ],
      correctIndices: [0],
      explanation:
        'По правилам broadcasting (расширения размерностей) измерения выравниваются справа: `bias` `[64]` расширяется до `[8, 128, 64]`, а `mask` `[8, 128, 1]` растягивается по последнему измерению с 1 до 64. Итоговая форма — `[8, 128, 64]`.',
      deepDiveTopic: 'Операции над тензорами PyTorch: shape, view/reshape, unsqueeze, broadcasting',
      recommendation: 'Всегда подписывайте размерности тензоров в комментариях (`# [B, T, H]`), чтобы не допускать тихих ошибок broadcasting.',
    },
    {
      id: 'm1_t6',
      missionId: 'm1_python_pytorch',
      order: 6,
      title: 'Критическая ошибка в цикле обучения PyTorch',
      format: 'code_analysis',
      dimension: 'practice',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_pytorch'],
      prompt: 'Почему модель в этом цикле обучения расходится и ведёт себя странно?',
      codeLanguage: 'python',
      codeSnippet: `for epoch in range(5):
    for xb, yb in train_loader:
        preds = model(xb)
        loss = criterion(preds, yb)
        loss.backward()
        optimizer.step()`,
      options: [
        'Нет вызова `optimizer.zero_grad()`, поэтому градиенты накапливаются между батчами',
        'Не вызван `model.eval()` перед `loss.backward()`',
        'Нужно вызывать `optimizer.step()` до `loss.backward()`',
        'Нельзя использовать цикл `for xb, yb in train_loader` внутри `for epoch`',
      ],
      correctIndices: [0],
      explanation:
        'В PyTorch градиенты по умолчанию суммируются (`.grad += ...`) — это удобно для gradient accumulation (накопления градиента), но без `optimizer.zero_grad(set_to_none=True)` шаг обновления складывает градиенты всех прошлых батчей и ломает обучение.',
      deepDiveTopic: 'Жизненный цикл шага оптимизации PyTorch: zero_grad, backward, step',
      recommendation: 'Проверьте свой шаблон training loop: `zero_grad(set_to_none=True)` → forward → loss → backward → clip_grad_norm → step.',
    },
    {
      id: 'm1_t7',
      missionId: 'm1_python_pytorch',
      order: 7,
      title: 'Режим валидации: model.eval() и torch.no_grad()',
      format: 'single',
      dimension: 'theory',
      priority: 'required',
      difficulty: 2,
      skillTags: ['python_pytorch'],
      prompt: 'Зачем на валидации в PyTorch нужны ОБА вызова: `model.eval()` и `with torch.no_grad():`?',
      options: [
        'Это синонимы — достаточно любого из них',
        '`model.eval()` выключает Dropout и переключает BatchNorm на накопленные статистики, а `torch.no_grad()` отключает построение графа градиентов и экономит память',
        '`torch.no_grad()` переводит модель на CPU, а `model.eval()` ускоряет диск',
        '`model.eval()` обнуляет веса последних слоёв',
      ],
      correctIndices: [1],
      explanation:
        'Эти механизмы независимы: без `model.eval()` Dropout продолжит шуметь и BatchNorm исказит прогноз на малых батчах; без `torch.no_grad()` (или `torch.inference_mode()`) тратится лишняя видеопамять на хранение активаций для обратного прохода.',
      deepDiveTopic: 'Различие model.train()/eval() и torch.no_grad()/inference_mode()',
      recommendation: 'Используйте `model.eval()` совместно с `torch.inference_mode()` при оценке и инференсе моделей.',
    },
    {
      id: 'm1_t8',
      missionId: 'm1_python_pytorch',
      order: 8,
      title: 'Dataset, DataLoader и последовательности разной длины',
      format: 'scenario',
      dimension: 'engineering',
      priority: 'required',
      difficulty: 3,
      skillTags: ['python_pytorch'],
      prompt:
        'Вы обучаете модель на текстах или аудиофрагментах разной длины. При запуске `DataLoader(dataset, batch_size=16)` возникает `RuntimeError: stack expects each tensor to be equal size`. Как правильно решить проблему?',
      options: [
        'Передать собственную функцию `collate_fn`, которая дополняет (padding) примеры до максимальной длины ВНУТРИ текущего батча и возвращает маску внимания',
        'Увеличить `num_workers=16` — тогда PyTorch автоматически выровняет длины',
        'Заменить `batch_size=16` на `shuffle=False`',
        'Удалить все короткие примеры из обучающего датасета',
      ],
      correctIndices: [0],
      explanation:
        'Стандартный `default_collate` пытается сделать `torch.stack`, требующий одинаковой формы тензоров. Динамический padding (дополнение) внутри `collate_fn` по максимуму текущего батча + `attention_mask` решает проблему и не тратит вычисления на лишние нули.',
      deepDiveTopic: 'PyTorch DataLoader: collate_fn, dynamic padding, num_workers, pin_memory',
      recommendation: 'Освойте динамическое батчирование (`collate_fn` + bucket sampler по длинам) — это особенно важно для NLP и ASR.',
    },
    {
      id: 'm1_t9',
      missionId: 'm1_python_pytorch',
      order: 9,
      title: 'Утечка памяти GPU при логировании loss',
      format: 'code_analysis',
      dimension: 'engineering',
      priority: 'required',
      difficulty: 3,
      skillTags: ['python_pytorch'],
      prompt: 'После 2000 шагов обучения внезапно падает ошибка CUDA Out of Memory (нехватка видеопамяти). Найдите причину в коде:',
      codeLanguage: 'python',
      codeSnippet: `losses = []
for xb, yb in train_loader:
    xb, yb = xb.to(device), yb.to(device)
    optimizer.zero_grad(set_to_none=True)
    loss = criterion(model(xb), yb)
    loss.backward()
    optimizer.step()
    losses.append(loss)`,
      options: [
        'В список `losses` сохраняется сам тензор `loss` с прикреплённым графом вычислений — нужно сохранять `loss.item()` или `loss.detach()`',
        'Ошибка в `xb.to(device)` — нужно вызывать `.cuda()` дважды',
        'Нельзя хранить Python-список `losses` внутри скрипта на GPU',
        'Метод `optimizer.step()` всегда требует ручного вызова `gc.collect()`',
      ],
      correctIndices: [0],
      explanation:
        'Тензор `loss` хранит ссылку на весь граф активаций текущей итерации. Если класть его в список без `.item()` (перевод в обычное float) или `.detach()`, сборщик мусора не сможет освободить видеопамять, и она линейно утекает до OOM.',
      deepDiveTopic: 'Управление памятью PyTorch GPU: detach, item, autograd graph',
      recommendation: 'Никогда не сохраняйте сырой `loss` в списки метрик или логгеры — всегда вызывайте `loss.item()`.',
    },
    {
      id: 'm1_t10',
      missionId: 'm1_python_pytorch',
      order: 10,
      title: 'Практический кейс: архитектура модуля обучения PyTorch',
      format: 'practical_case',
      dimension: 'architecture',
      priority: 'required',
      difficulty: 3,
      skillTags: ['python_pytorch'],
      caseContext:
        'Нужно подготовить чистый, воспроизводимый PyTorch-пайплайн для обучения классификатора с возможностью безопасно прервать и продолжить обучение с чекпоинта на сервере.',
      prompt:
        'Какой набор данных обязательно нужно сохранять в чекпоинте (checkpoint), чтобы продолжить обучение без скачка качества, и отметьте ключевые инженерные шаги в чек-листе ниже:',
      options: [
        'Только `model.state_dict()` — всё остальное восстановится само',
        '`model.state_dict()`, `optimizer.state_dict()`, `scheduler.state_dict()`, номер эпохи/шага и фиксированные seed (зерна случайности)',
        'Только готовые предсказания на train-выборке',
        'Полную копию всех исходных файлов датасета внутри `.pt`',
      ],
      correctIndices: [1],
      rubricItems: [
        { id: 'r1', label: 'Зафиксировать random/numpy/torch seed для воспроизводимости', isKey: true },
        { id: 'r2', label: 'Сохранять optimizer.state_dict() (включая моменты Adam)', isKey: true },
        { id: 'r3', label: 'Отдельно сохранять лучший чекпоинт по валидационной метрике и последний для resume', isKey: true },
        { id: 'r4', label: 'Хранить гиперпараметры/версию кода рядом с весами', isKey: true },
        { id: 'r5', label: 'Сбрасывать learning rate на максимум при каждом перезапуске', isKey: false },
      ],
      notePrompt: 'По желанию опишите структуру вашего модуля (data.py, model.py, train.py, eval.py):',
      explanation:
        'Оптимизаторы вроде AdamW хранят скользящие средние градиентов, а scheduler помнит текущий learning rate. Потеря их состояний при перезапуске даёт резкий скачок loss и портит веса.',
      deepDiveTopic: 'Воспроизводимость и чекпоинтинг в PyTorch',
      recommendation: 'Выносите сохранение/загрузку чекпоинтов в отдельную функцию с `model`, `optimizer`, `scheduler`, `scaler` (при AMP) и метаданными шага.',
    },
  ],
};
