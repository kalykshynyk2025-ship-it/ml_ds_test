export interface ClaimMappingItem {
  id: string;
  claim: string;
  projects: string;
  honestNote?: string;
}

export interface PipelineStepItem {
  id: string;
  step: number;
  title: string;
  projectRef: string;
  whatIDid: string;
  interviewPhrase: string;
  codeTitle: string;
  codeSnippet: string;
  trapQuestion: string;
  trapAnswer: string;
  theaterAnalogy: string;
}

export interface ResumeProjectCard {
  id: string;
  order: number;
  title: string;
  repoLabel: string;
  url?: string;
  summary: string;
  stack: string;
  interviewHook: string;
}

export const RESUME_SUMMARY_FACTS = [
  'Рыбаков Алексей Васильевич · Intern Data Scientist / ML Engineer (Москва)',
  'Опыт: 6 лет, основатель и руководитель театра · команда 15+ · 30+ спектаклей для 8 000+ зрителей',
  'Партнёрства: ГУУ, Московский дом национальностей, ВТБ Арена Плаза, ПАО «Т Плюс», РАО',
  'Автоматизация: n8n и AI-агенты для сбора заявок, напоминаний и обработки отзывов',
  'Финалист Международной премии «МЫВМЕСТЕ 2026» (Лидер социальных изменений)',
  'Обучение: Школа 21 от Сбера (DS/ML, 2025–н.в.) · Техноград (Аналитик данных, 2026) · СГИИ',
  'Языки: русский (родной), английский (B1), марийский (разговорный)',
];

export const RESUME_CLAIM_MAP: ClaimMappingItem[] = [
  {
    id: 'map_prep',
    claim: 'Предобработка: пропуски, дубли, кодирование категорий, EDA и визуализация',
    projects: 'ML1_Introduction_training · ML2_Supervised_learning · кейс Технограда',
    honestNote:
      'В резюме прямо указаны EDA, визуализация и предобработка в ML1, а также обработка данных в Pandas в кейсе Технограда.',
  },
  {
    id: 'map_split_cv',
    claim: 'Деление на train/test, кросс-валидация, подбор гиперпараметров (GridSearchCV) и борьба с переобучением',
    projects: 'ML3_Validation · ML5_Decision_trees',
    honestNote:
      'В резюме для ML3 прямо указаны «кросс-валидация, разделение выборки, подбор гиперпараметров, борьба с переобучением». Если в ноутбуке ML3 использовался именно GridSearchCV — смело называй его; если другой перебор (RandomizedSearchCV / цикл) — уточни это честно.',
  },
  {
    id: 'map_balance_cls',
    claim: 'Проверка баланса классов, сравнение LogReg, SVM и kNN по accuracy, precision, recall, F1',
    projects: 'ML4_Classification_problems',
    honestNote:
      'В резюме для ML4 прямо указаны бинарная и многоклассовая классификация и сравнение LogReg, SVM и kNN по accuracy, precision, recall, F1. Метрика ROC-AUC в тексте резюме отдельно не выписана — проверь ноутбук ML4 перед интервью или формулируй: «оценивал по accuracy, precision, recall, F1, а для сравнения ранжирования при разных порогах понимаю и применяю ROC-AUC».',
  },
  {
    id: 'map_trees',
    claim: 'Интерпретация важности признаков и настройка параметров деревьев решений',
    projects: 'ML5_Decision_trees',
    honestNote:
      'Прямое попадание в резюме: «деревья для классификации и регрессии, анализ важности признаков, настройка параметров».',
  },
  {
    id: 'map_sql_bi',
    claim: 'SQL (JOIN, подзапросы), Pandas, сводные таблицы, Superset и автоматизация',
    projects: 'Кейс Технограда · n8n / AI-агенты в театре',
    honestNote:
      'В опыте работы прямо указана автоматизация заявок, напоминаний и отзывов через n8n и AI-агенты.',
  },
];

export const RESUME_PIPELINE_STEPS: PipelineStepItem[] = [
  {
    id: 'step_eda',
    step: 1,
    title: 'Разведка данных (EDA) и визуализация',
    projectRef: 'ML1_Introduction_training',
    whatIDid:
      'Смотрел размер таблицы, типы столбцов, распределения признаков, выбросы, корреляции и зависимости между признаками и целевой переменной.',
    interviewPhrase:
      '«Начинал всегда с EDA в проекте ML1_Introduction_training: проверял форму таблицы, типы данных, пропуски, распределения и выбросы через pandas и matplotlib, чтобы не обучать модель на мусоре.»',
    codeTitle: 'Python: базовый EDA перед обучением',
    codeSnippet: `print(df.shape)
print(df.info())
print(df.describe())
print((df.isna().mean() * 100).round(2).sort_values(ascending=False))`,
    trapQuestion: 'Зачем смотреть распределения до выбора модели?',
    trapAnswer:
      'Линейные модели, SVM и kNN чувствительны к выбросам и масштабу; сильный перекос или мусорные значения (например, возраст 999) сразу ломают метрики.',
    theaterAnalogy:
      'Как осмотр сцены и знакомство с залом до первой репетиции: сначала узнаёшь, где скрипит пол и куда не долетает свет.',
  },
  {
    id: 'step_clean',
    step: 2,
    title: 'Заполнение пропусков и удаление дубликатов',
    projectRef: 'ML1_Introduction_training',
    whatIDid:
      'Убирал полные и логические дубликаты, а пропуски обрабатывал по типу признака: для чисел при выбросах — медиана, при близком к нормальному распределении — среднее, для категорий — мода или отдельная метка "unknown". Критично: статистики вычисляются только на train.',
    interviewPhrase:
      '«Убирал дубли, чтобы одни и те же объекты не попали одновременно в train и test, а пропуски заполнял медианой для чисел (она устойчива к выбросам) или отдельной категорией. Статистики для заполнения считал только на обучающей выборке, чтобы избежать утечки данных.»',
    codeTitle: 'Python: чистка дублей и заполнение без утечки',
    codeSnippet: `df = df.drop_duplicates()

# После разбиения на X_train / X_test:
num_median = X_train['age'].median()
X_train['age'] = X_train['age'].fillna(num_median)
X_test['age'] = X_test['age'].fillna(num_median)

X_train['city'] = X_train['city'].fillna('unknown')
X_test['city'] = X_test['city'].fillna('unknown')`,
    trapQuestion: 'Почему нельзя заполнить пропуски медианой по всему датасету до split?',
    trapAnswer:
      'Это утечка данных (data leakage): информация о распределении теста попадает в обучение, и оценка качества становится завышенной.',
    theaterAnalogy:
      'Убрать дубли — значит вычеркнуть двойные билеты на одно место, чтобы зал не казался полнее, чем есть на самом деле.',
  },
  {
    id: 'step_encode',
    step: 3,
    title: 'Кодирование категорий и масштабирование',
    projectRef: 'ML1_Introduction_training · ML4_Classification_problems',
    whatIDid:
      'Переводил текстовые категории в числа: One-Hot Encoding для номинальных признаков без порядка (город, жанр) и Ordinal/Label Encoding для порядковых признаков. Для SVM, kNN и логистической регрессии применял StandardScaler, потому что они зависят от расстояний и масштаба.',
    interviewPhrase:
      '«Номинальные категории кодировал через OneHotEncoder, чтобы не навязывать ложный порядок, а перед LogReg, SVM и kNN масштабировал числовые признаки через StandardScaler внутри Pipeline — иначе крупные числа вроде зарплаты перебивают мелкие вроде возраста.»',
    codeTitle: 'Python: ColumnTransformer + Pipeline',
    codeSnippet: `from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

preprocessor = ColumnTransformer([
    ('num', Pipeline([
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler()),
    ]), num_cols),
    ('cat', Pipeline([
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('ohe', OneHotEncoder(handle_unknown='ignore')),
    ]), cat_cols),
])`,
    trapQuestion: 'Зачем нужен handle_unknown="ignore" в OneHotEncoder?',
    trapAnswer:
      'Если на тесте или в продакшене появится новая категория (например, новый город), модель не упадёт с ошибкой, а закодирует её нулями.',
    theaterAnalogy:
      'Масштабирование — это саундчек: если один актёр кричит в микрофон, а другой шепчет без него, зритель слышит только первого.',
  },
  {
    id: 'step_split',
    step: 4,
    title: 'Разделение на train/test и проверка баланса классов',
    projectRef: 'ML3_Validation · ML4_Classification_problems',
    whatIDid:
      'Проверял доли классов через value_counts(normalize=True). Делил выборку на обучающую и отложенную тестовую (обычно 80/20) с параметром stratify=y, чтобы сохранить одинаковую долю классов в обеих частях. Тест оставлял закрытым до финальной проверки.',
    interviewPhrase:
      '«В ML3_Validation и ML4_Classification_problems сначала проверял баланс классов через value_counts(normalize=True), затем делил данные на train/test с stratify=y и фиксированным random_state, чтобы доли классов совпадали и результат был воспроизводим.»',
    codeTitle: 'Python: баланс классов и стратификация',
    codeSnippet: `from sklearn.model_selection import train_test_split

print(y.value_counts(normalize=True).round(3))

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)`,
    trapQuestion: 'А если данные — временной ряд (продажи по датам)?',
    trapAnswer:
      'Случайное разбиение нельзя! Нужно делить строго по времени (прошлое → train, будущее → test) или использовать TimeSeriesSplit, иначе модель заглянет в будущее.',
    theaterAnalogy:
      'Нельзя показывать актёру рецензию с премьеры во время репетиции — тестовая выборка всегда лежит в запечатанном конверте.',
  },
  {
    id: 'step_cv',
    step: 5,
    title: 'Кросс-валидация и борьба с переобучением',
    projectRef: 'ML3_Validation',
    whatIDid:
      'Вместо одного случайного разбиения оценивал устойчивость модели на StratifiedKFold (например, 5 фолдов). Сравнивал метрики на train и на validation: большой разрыв указывал на переобучение (overfitting), с которым боролся регуляризацией (C/L1/L2) и ограничением глубины деревьев.',
    interviewPhrase:
      '«В проекте ML3_Validation я использовал кросс-валидацию, чтобы оценка не зависела от одного удачного разбиения. Всегда сравнивал качество на train и validation: если train сильно выше, значит модель переобучилась — ограничивал сложность и добавлял регуляризацию.»',
    codeTitle: 'Python: StratifiedKFold и проверка разброса метрик',
    codeSnippet: `from sklearn.model_selection import StratifiedKFold, cross_val_score

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_val_score(pipe, X_train, y_train, cv=cv, scoring='f1')
print(f'F1 CV: {scores.mean():.3f} ± {scores.std():.3f}')`,
    trapQuestion: 'О чём говорит большой разброс (± std) между фолдами?',
    trapAnswer:
      'Модель нестабильна: либо слишком мало данных, либо сильные выбросы/перекос, либо модель переусложнена.',
    theaterAnalogy:
      'Один удачный показ — не успех: прогоняем спектакль перед 5 разными составами зрителей, чтобы убедиться, что он держит зал стабильно.',
  },
  {
    id: 'step_grid',
    step: 6,
    title: 'Подбор гиперпараметров (GridSearchCV)',
    projectRef: 'ML3_Validation · ML5_Decision_trees',
    whatIDid:
      'Оборачивал препроцессинг и модель в единый Pipeline, задавал сетку ключевых гиперпараметров (C и penalty в LogReg, C/kernel/gamma в SVM, n_neighbors/weights в kNN, max_depth/min_samples_leaf в дереве) и подбирал лучшую комбинацию на кросс-валидации по целевой метрике.',
    interviewPhrase:
      '«Гиперпараметры подбирал через GridSearchCV с кросс-валидацией внутри Pipeline, чтобы препроцессинг обучался отдельно в каждом фолде. Например, для дерева в ML5 ограничивал max_depth и min_samples_leaf, а для SVM и kNN настраивал C, kernel и число соседей.»',
    codeTitle: 'Python: GridSearchCV внутри Pipeline',
    codeSnippet: `from sklearn.model_selection import GridSearchCV

param_grid = {
    'model__C': [0.1, 1, 10],
    'model__kernel': ['linear', 'rbf'],
}
grid = GridSearchCV(
    pipe,
    param_grid=param_grid,
    cv=cv,
    scoring='f1',
    n_jobs=-1,
)
grid.fit(X_train, y_train)
best_model = grid.best_estimator_`,
    trapQuestion: 'Почему после GridSearchCV нельзя верить только grid.best_score_?',
    trapAnswer:
      'Потому что гиперпараметры подбирались под эти же фолды — лучшую модель обязательно нужно один раз проверить на отложенном X_test, который не участвовал в подборе.',
    theaterAnalogy:
      'Как настройка света и звука на репетициях: подбираешь комбинацию, которая работает на всех прогонах, и затем проверяешь на настоящей премьере (X_test).',
  },
  {
    id: 'step_metrics',
    step: 7,
    title: 'Оценка качества: Accuracy, Precision, Recall, F1 и ROC-AUC',
    projectRef: 'ML4_Classification_problems',
    whatIDid:
      'Подбирал метрику под задачу и баланс классов: accuracy — только при сбалансированных классах; precision — когда дороги ложные срабатывания; recall — когда дорого пропустить целевой класс; F1 — как баланс между ними; ROC-AUC — чтобы оценить способность модели разделять классы при всех порогах вероятности.',
    interviewPhrase:
      '«В ML4_Classification_problems я оценивал бинарную и многоклассовую классификацию по accuracy, precision, recall и F1, потому что при дисбалансе accuracy обманывает. Дополнительно для вероятностных прогнозов важно смотреть ROC-AUC (или PR-AUC при редком классе) и матрицу ошибок.»',
    codeTitle: 'Python: полный отчёт метрик классификации',
    codeSnippet: `from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

y_pred = best_model.predict(X_test)
y_proba = best_model.predict_proba(X_test)[:, 1]

print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))
print('ROC-AUC:', round(roc_auc_score(y_test, y_proba), 3))`,
    trapQuestion: 'Чем ROC-AUC отличается от F1?',
    trapAnswer:
      'F1 считается для жёсткого порога (например, 0.5) и зависит от выбора порога, а ROC-AUC оценивает качество ранжирования вероятностей по всем порогам сразу (но при очень редком классе PR-AUC строже).',
    theaterAnalogy:
      'Металлодетектор на входе должен не пропустить угрозу (Recall), а автоматический штраф должен быть точным, чтобы не обидеть честного зрителя (Precision). F1 держит равновесие.',
  },
  {
    id: 'step_compare',
    step: 8,
    title: 'Сравнение LogReg, SVM, kNN и выбор лучшей модели',
    projectRef: 'ML4_Classification_problems · ML5_Decision_trees',
    whatIDid:
      'Обучал несколько разных по природе моделей на одном и том же разбиении и препроцессинге (линейная модель — логистическая регрессия, метод опорных векторов — SVM, метрический алгоритм — kNN, а в ML5 — деревья решений). Сводил метрики в одну таблицу, проверял разрыв train vs test и выбирал модель по лучшей целевой метрике (F1), устойчивости и интерпретируемости.',
    interviewPhrase:
      '«В проекте ML4_Classification_problems я в равных условиях сравнивал логистическую регрессию, SVM и kNN на одном разбиении: смотрел на F1, precision, recall и accuracy, плюс на стабильность между train и test. Если простая интерпретируемая модель почти не уступала сложной, предпочитал её. А в ML5 дополнительно анализировал важность признаков дерева.»',
    codeTitle: 'Python: честная таблица сравнения моделей',
    codeSnippet: `from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import f1_score, accuracy_score

models = {
    'LogReg': LogisticRegression(max_iter=1000, class_weight='balanced'),
    'SVM': SVC(probability=True, class_weight='balanced'),
    'kNN': KNeighborsClassifier(n_neighbors=5),
}

for name, clf in models.items():
    pipe = Pipeline([('prep', preprocessor), ('model', clf)])
    pipe.fit(X_train, y_train)
    pred = pipe.predict(X_test)
    print(f'{name:6s} | acc={accuracy_score(y_test, pred):.3f} | f1={f1_score(y_test, pred, average="weighted"):.3f}')`,
    trapQuestion: 'Когда выбрать логистическую регрессию вместо SVM, даже если F1 у SVM выше на 0.01?',
    trapAnswer:
      'Когда важны интерпретируемость коэффициентов, скорость обучения и инференса, а разница 0.01 укладывается в погрешность разброса кросс-валидации.',
    theaterAnalogy:
      'Выбор финального состава на премьеру: берёшь не просто самого громкого солиста, а того, кто стабильно держит весь спектакль и понятен команде.',
  },
];

export const RESUME_PROJECTS: ResumeProjectCard[] = [
  {
    id: 'proj_ml1',
    order: 1,
    title: 'Введение в машинное обучение',
    repoLabel: 'ML1_Introduction_training',
    url: 'https://github.com/mensclubrefactoring-wq/ML1_Introduction_training',
    summary: 'EDA, визуализация, предобработка данных. Обучение и оценка моделей регрессии и классификации.',
    stack: 'Python (pandas, numpy, matplotlib, scikit-learn), Jupyter',
    interviewHook: 'Ссылаться при вопросах про EDA, пропуски, дубли, кодирование и первые модели.',
  },
  {
    id: 'proj_ml2',
    order: 2,
    title: 'Обучение с учителем',
    repoLabel: 'ML2_Supervised_learning',
    url: 'https://github.com/mensclubrefactoring-wq/ML2_Supervised_learning',
    summary: 'Реализация основных алгоритмов supervised learning, линейные модели для регрессии.',
    stack: 'Python (pandas, numpy, scikit-learn)',
    interviewHook: 'Показывает понимание базовых алгоритмов и линейных моделей под капотом.',
  },
  {
    id: 'proj_ml3',
    order: 3,
    title: 'Валидация и оценка моделей',
    repoLabel: 'ML3_Validation',
    url: 'https://github.com/mensclubrefactoring-wq/ML3_Validation',
    summary: 'Кросс-валидация, разделение выборки, подбор гиперпараметров, борьба с переобучением.',
    stack: 'Python (scikit-learn, pandas, numpy)',
    interviewHook: 'Опорный проект для вопросов про train/test, CV, GridSearchCV и overfitting.',
  },
  {
    id: 'proj_ml4',
    order: 4,
    title: 'Задачи классификации',
    repoLabel: 'ML4_Classification_problems',
    url: 'https://github.com/mensclubrefactoring-wq/ML4_Classification_problems',
    summary: 'Бинарная и многоклассовая классификация. Сравнение LogReg, SVM и kNN по accuracy, precision, recall, F1.',
    stack: 'Python (scikit-learn, pandas, numpy, matplotlib)',
    interviewHook: 'Главный кейс для вопроса «сравнивал модели и выбирал лучшую по метрикам».',
  },
  {
    id: 'proj_ml5',
    order: 5,
    title: 'Деревья решений',
    repoLabel: 'ML5_Decision_trees',
    url: 'https://github.com/mensclubrefactoring-wq/ML5_Decision_trees',
    summary: 'Деревья для классификации и регрессии, анализ важности признаков, настройка параметров.',
    stack: 'Python (scikit-learn, pandas, numpy, matplotlib)',
    interviewHook: 'Опорный проект для вопросов про интерпретацию моделей и важность признаков.',
  },
  {
    id: 'proj_tg',
    order: 6,
    title: 'Аналитика данных в Технограде',
    repoLabel: 'Учебный кейс (2026)',
    summary: 'SQL-запросы с JOIN и подзапросами, обработка данных в Pandas, сводные таблицы, дашборды в Superset.',
    stack: 'SQL, Python (pandas), Google Sheets, Superset',
    interviewHook: 'Доказывает связку SQL → Pandas → BI-дашборд на бизнес-задаче.',
  },
  {
    id: 'proj_it',
    order: 7,
    title: 'Сайт-визитка иммерсивного театра',
    repoLabel: 'IT_theatr',
    url: 'https://github.com/mensclubrefactoring-wq/IT_theatr',
    summary: 'Лендинг с адаптивной вёрсткой и публикацией на GitHub Pages, собран с помощью ИИ-инструментов.',
    stack: 'JavaScript, HTML, CSS, Vite',
    interviewHook: 'Кейс про проверку результатов ИИ и ручную правку мобильной вёрстки.',
  },
  {
    id: 'proj_os',
    order: 8,
    title: 'ML & DS Career OS',
    repoLabel: 'career-planner-fawn.vercel.app',
    url: 'http://career-planner-fawn.vercel.app',
    summary: 'Интерактивный дашборд для управления карьерой в ML/DS: анализ требований вакансий, база компаний, матрица навыков.',
    stack: 'React, TypeScript, Vercel, REST API',
    interviewHook: 'Показывает системность, продуктовое мышление и умение доводить прототип до релиза.',
  },
  {
    id: 'proj_compass',
    order: 9,
    title: 'Карьерный Компас',
    repoLabel: 'career-wheel.vercel.app',
    url: 'http://career-wheel.vercel.app',
    summary: 'Веб-приложение для аудита карьеры по 8 критериям: визуализация, генератор отчётов, экспорт в PDF.',
    stack: 'React, JavaScript, HTML, CSS, Vercel',
    interviewHook: 'Ещё одно рабочее приложение для визуализации и отчётности.',
  },
];

export interface AnswerPhraseItem {
  id: string;
  quote: string;
  plainExplanation: string;
  example: string;
  theaterAnalogy: string;
  followUpTip: string;
}

export const ANSWER_PHRASE_BREAKDOWN: AnswerPhraseItem[] = [
  {
    id: 'phr_metrics',
    quote: '«Оценивал качество моделей по метрикам — accuracy, precision, recall, F1, ROC-AUC — и через кросс-валидацию»',
    plainExplanation:
      'Это способы честно измерить, насколько хорошо модель угадывает ответ на новых примерах. Accuracy — доля всех верных ответов; Precision — среди всех, кого модель назвала «да», сколько реально «да»; Recall — какую долю всех настоящих «да» модель нашла; F1 — баланс между Precision и Recall; ROC-AUC — насколько хорошо модель отделяет «да» от «нет» при любых порогах вероятности (0.5 — как монетка, 1.0 — идеально). Кросс-валидация делит обучающие данные на несколько частей (фолдов) и прогоняет модель несколько раз, чтобы оценка не зависела от одной удачной выборки.',
    example:
      'Если из 100 гостей 10 придут второй раз: «accuracy» даст 90% даже если модель всем скажет «не придёт», а вот F1 и Recall сразу поймают, что она пропустила всех постоянных зрителей.',
    theaterAnalogy:
      'Не одна рецензия с первого показа, а оценки 5 разных составов зрителей по двум критериям сразу: «кого позвали правильно» и «кого не забыли позвать».',
    followUpTip:
      'Помни про честность: в ML4 в резюме указаны accuracy, precision, recall, F1 — если спросят про ROC-AUC, объясни смысл и скажи, что дополнительно применяешь его для вероятностей.',
  },
  {
    id: 'phr_prod_new_data',
    quote: '«В продакшене важно следить за качеством на новых данных»',
    plainExplanation:
      'В учебном ноутбуке данные статичны: обучил → проверил → сдал. В реальной работе (продакшене) каждый день приходят новые живые клиенты, меняется сезон, экономика, интерфейс сайта. Поэтому модель нельзя один раз «отпустить в плавание» — нужно регулярно проверять, не падают ли её метрики и не начинают ли приходить сломанные данные.',
    example:
      'Рекомендатор спектаклей отлично работал весной, но летом приехали туристы — без мониторинга он продолжает советовать локальные зимние события.',
    theaterAnalogy:
      'Премьера — это только старт. Режиссёр смотрит на зал каждый вечер проката, потому что публика во вторник и в субботу реагирует по-разному.',
    followUpTip:
      'Если спросят «а какие метрики смотришь, пока нет истинных ответов?» — отвечай: распределение входных признаков, распределение предсказаний модели и технические ошибки/время ответа (latency).',
  },
  {
    id: 'phr_drift_psi_ks',
    quote: '«Ловить дрейф (PSI/KS)»',
    plainExplanation:
      'Дрейф данных (Data Drift) — это когда новые данные стали непохожими на те, на которых модель училась (например, средний возраст покупателя сместился с 30 на 50 лет). PSI (Population Stability Index) — одно число, показывающее, насколько сильно «уехало» распределение признака: до 0.1 — стабильно, 0.1–0.25 — есть сдвиг, пора глянуть, больше 0.25 — сильный дрейф, возможно пора переобучать. KS-тест (Колмогорова–Смирнова) сравнивает два распределения по максимальному расхождению их накопленных кривых и даёт статистический сигнал, действительно ли выборки различаются.',
    example:
      'Если вдруг 40% заявок стали приходить с пустым полем «город» или средний чек вырос вдвое — PSI сразу подсветит аварию ещё до жалоб клиентов.',
    theaterAnalogy:
      'Ты готовил спектакль под молодёжь, а в зал вдруг пришли школьники и пенсионеры. PSI/KS — это градусник, который вовремя говорит: «Аудитория поменялась, проверь постановку».',
    followUpTip:
      'Различай Data Drift (поменялись входные данные) и Concept Drift (данные те же, но поменялось само поведение людей — например, после кризиса).',
  },
  {
    id: 'phr_calibrate_manual',
    quote: '«Калибровать автоматические оценки вручную на контрольной выборке с экспертами, но на практике этого не делал»',
    plainExplanation:
      'Когда ответов слишком много (тысячи текстов чат-бота или прогнозов), их оценивают автоматически — например, другой нейросетью (LLM-as-a-judge) или автометриками. Но «судья» тоже может ошибаться: любить слишком длинные ответы или не замечать выдумок. Поэтому берут контрольную выборку (например, 100–200 примеров), просят живых экспертов поставить оценки вручную и сверяют, насколько автомат совпадает с людьми (корреляция, Cohen’s Kappa). Фраза «но на практике этого не делал» — честное обозначение границы опыта.',
    example:
      'Эксперты-редакторы проверяют 100 ответов бота и ставят 1–5; если LLM-судья совпадает с ними на 85–90%, ему можно доверять массовый контроль.',
    theaterAnalogy:
      'Перед тем как пустить нового театрального критика оценивать весь сезон, худсовет сверяет его баллы с мнением опытных режиссёров на первых 10 спектаклях.',
    followUpTip:
      'Честность «на практике не делал, но понимаю принцип» работает на стажировке намного лучше выдумок.',
  },
  {
    id: 'phr_logreg_tree_importance',
    quote: '«Обучал логистическую регрессию, деревья решений и сравнивал их, интерпретируя важность признаков»',
    plainExplanation:
      'Логистическая регрессия — простая и быстрая линейная модель: она даёт каждому признаку свой вес (коэффициент), по знаку и величине которого видно, что тянет ответ к «да», а что к «нет». Дерево решений работает как цепочка простых вопросов «если → то» (например, «возраст > 25?» → «был на сайте больше 2 раз?»). Важность признаков (feature_importances_) показывает, какие именно вопросы или веса сильнее всего помогли модели принимать решения. Сравнение двух разных семейств моделей показывает, есть ли в данных сложные нелинейные связи.',
    example:
      'В прогнозе покупки билета дерево показало, что главные признаки — число ранних регистраций, день недели и площадка, а цвет баннера почти не влияет.',
    theaterAnalogy:
      'Две версии одной пьесы: строгий минимализм (логистическая регрессия) и разветвлённый квест «если зритель пошёл налево...» (дерево решений). Важность признаков показывает, какие актёры реально тащат сцену.',
    followUpTip:
      'Подвох на интервью: у логистической регрессии сравнивать коэффициенты можно только после масштабирования признаков (StandardScaler), а у дерева важность может завышать признаки с большим числом уникальных значений.',
  },
  {
    id: 'phr_adequacy_baseline',
    quote: '«Адекватность проверял через кросс-валидацию и сравнение с базовой моделью (baseline)»',
    plainExplanation:
      '«Адекватность» — значит модель действительно выучила полезную закономерность, а не просто угадала случайно. Baseline (базовая модель) — самое тупое простое правило: например, всегда предсказывать самый частый класс или среднее значение. Если ваша умная модель даёт F1 = 0.72, а простое правило даёт 0.71 — модель почти бесполезна. Кросс-валидация подтверждает, что победа над baseline стабильна на разных кусках данных.',
    example:
      'Если 80% клиентов не уходят в отток, baseline «всегда говорить не уйдёт» даёт 80% accuracy. Настоящая модель обязана заметно превзойти его по F1 / PR-AUC.',
    theaterAnalogy:
      'Если новый сценарий со спецэффектами держит зал не лучше, чем простое чтение текста со стула — спецэффекты не окупились.',
    followUpTip:
      'Назови инструмент: в scikit-learn для этого есть DummyClassifier / DummyRegressor.',
  },
  {
    id: 'phr_cycle',
    quote: '«В учебных проектах — EDA, предобработка, обучение и оценка моделей»',
    plainExplanation:
      'Это краткая формула полного базового цикла Data Science в 4 словах: 1) EDA — изучил данные глазами и графиками, нашёл аномалии; 2) Предобработка — почистил пропуски и дубли, закодировал категории, отмасштабировал, поделил на train/test; 3) Обучение — прогнал модели и подобрал параметры; 4) Оценка — честно измерил качество по нужным метрикам и сравнил с baseline.',
    example:
      'Эта связка красиво собирает весь ваш опыт из проектов ML1–ML5 в одну короткую и уверенную фразу.',
    theaterAnalogy:
      'Читаем пьесу (EDA) → готовим сцену и реквизит (предобработка) → репетируем (обучение) → смотрим реакцию зала (оценка).',
    followUpTip:
      'После этой фразы удобно сделать паузу на 1–2 секунды: интервьюер сам выберет, в какой из 4 шагов углубиться.',
  },
];

