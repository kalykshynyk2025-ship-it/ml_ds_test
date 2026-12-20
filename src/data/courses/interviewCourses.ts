import { MiniCourse } from '../../types/game';

export const INTERVIEW_COURSES: MiniCourse[] = [
  {
    id: 'ml-datasets-validation',
    category: 'interview',
    categoryLabel: 'Интервью и прод',
    title: 'Датасеты, разметка и подбор ML',
    subtitle: 'Сбор и качество данных, баланс классов, GridSearchCV и мат. моделирование',
    icon: 'rover',
    accentHex: '#F59E0B',
    levelLabel: 'Базовый → Интервью',
    estimatedMinutes: 30,
    topicsSummary: 'Датасеты · Разметка · F1 / ROC-AUC · GridSearchCV · Мат. моделирование',
    lessons: [
      {
        id: 'mld_1',
        order: 1,
        title: 'Проектирование датасета: от задачи к таблице',
        durationMinutes: 6,
        summary: 'Как собрать чистую выборку без утечек будущего и правильно разделить train/test.',
        theory: [
          'Сначала формулируйте цель и единицу наблюдения (пользователь, билет, заявка) — и только потом собирайте признаки.',
          'Проверяйте дубликаты, пропуски, аномальные значения и соответствие типов до любого обучения модели.',
          'Утечка данных (data leakage) — главная ошибка новичка: fit на всём датасете или признаки из будущего завышают метрики на обучении, но ломают модель в жизни.',
        ],
        simpleAnalogy:
          'Как кастинг в спектакль: нельзя показывать актёру рецензию на премьеру до репетиции — так и тестовую выборку прячут в отдельный конверт с самого начала.',
        codeTitle: 'Python: чистка и безопасное разбиение train/test',
        codeExample: `import pandas as pd
from sklearn.model_selection import train_test_split

df = pd.read_csv('tickets.csv').drop_duplicates()

X = df.drop(columns=['bought'])
y = df['bought']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Медиану считаем ТОЛЬКО на train, потом применяем к test
median_age = X_train['age'].median()
X_train['age'] = X_train['age'].fillna(median_age)
X_test['age'] = X_test['age'].fillna(median_age)`,
        businessExample:
          'В банковском скоринге признаки о просрочке после выдачи кредита нельзя включать в обучение модели одобрения.',
        cultureExample:
          'При прогнозировании посещаемости фестиваля разделяйте прошлые и будущие сезоны по дате, а не случайно.',
        checkQuestion: 'Зачем вычислять медиану для заполнения пропусков только на X_train, а не на всём датасете?',
        checkOptions: [
          'Чтобы избежать утечки информации из тестовой выборки в обучение',
          'Потому что у X_test не бывает пропусков',
          'Чтобы модель обучалась в 10 раз быстрее',
          'Так требует синтаксис pandas',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Если посчитать статистику по всему датасету, часть информации о распределении X_test просочится в обучение, и оценка качества станет завышенной.',
      },
      {
        id: 'mld_2',
        order: 2,
        title: 'Разметка данных и контроль её качества',
        durationMinutes: 6,
        summary: 'Как проектировать инструкции для разметчиков и проверять согласованность меток.',
        theory: [
          'Хорошая разметка начинается с чёткого гайдлайна: определения классов, пограничные примеры и правило «что делать, если непонятно».',
          'Качество разметки проверяют двойной разметкой (overlap): одни и те же примеры дают разным людям и считают долю совпадений или Kappa Коэна.',
          'Ошибки в разметке («шумные метки») задают потолок качества модели — даже идеальный алгоритм не исправит противоречивый датасет.',
        ],
        simpleAnalogy:
          'Если двум критикам не объяснить, что такое «комедия», а что «драма», они поставят одному спектаклю разные оценки — и модель запутается.',
        codeTitle: 'Python: проверка согласованности двух разметчиков',
        codeExample: `from sklearn.metrics import cohen_kappa_score

annotator_a = [1, 0, 1, 1, 0, 0, 1, 0]
annotator_b = [1, 0, 1, 0, 0, 0, 1, 1]

kappa = cohen_kappa_score(annotator_a, annotator_b)
print(f'Cohen Kappa: {kappa:.2f}')  # > 0.7 — хорошее согласие`,
        businessExample:
          'При модерации отзывов клиентов вводят контрольные «золотые» примеры (honeypots), чтобы ловить небрежных разметчиков.',
        cultureExample:
          'Для датасета орнаментов народов России эксперты-этнографы заранее фиксируют правила отличия марийских и чувашских узоров.',
        checkQuestion: 'Какой инструмент помогает измерить согласованность двух разметчиков с учётом случайных совпадений?',
        checkOptions: [
          'Коэффициент Kappa Коэна (Cohen’s Kappa)',
          'Обычное среднее арифметическое',
          'Количество строк в CSV',
          'Команда git status',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Cohen’s Kappa показывает, насколько оценки двух разметчиков совпадают сверх того, что могло бы произойти случайно.',
      },
      {
        id: 'mld_3',
        order: 3,
        title: 'Баланс классов и выбор метрик: F1 vs Accuracy',
        durationMinutes: 6,
        summary: 'Почему при 95% нулей accuracy обманывает и как выбирать правильную метрику.',
        theory: [
          'При сильном дисбалансе (например, 98% обычных транзакций и 2% мошеннических) глупая модель «всегда 0» получит 98% accuracy.',
          'Precision отвечает на вопрос «из всех, кого мы назвали положительным, сколько реально такие», Recall — «какую долю всех положительных мы нашли».',
          'F1 — гармоническое среднее Precision и Recall; ROC-AUC оценивает качество ранжирования при всех порогах (а PR-AUC ещё строже при редком классе).',
        ],
        simpleAnalogy:
          'Охранник в театре может не пустить никого — тогда не пройдёт ни один безбилетник (Recall 100% на них, но зрителей 0). Баланс точности и полноты — это и есть F1.',
        codeTitle: 'Python: сравнение моделей по F1 и ROC-AUC',
        codeExample: `from sklearn.metrics import classification_report, roc_auc_score
from sklearn.linear_model import LogisticRegression

clf = LogisticRegression(class_weight='balanced', max_iter=1000)
clf.fit(X_train, y_train)

preds = clf.predict(X_test)
probas = clf.predict_proba(X_test)[:, 1]

print(classification_report(y_test, preds))
print('ROC-AUC:', round(roc_auc_score(y_test, probas), 3))`,
        businessExample:
          'В антифроде и медицине критичен Recall (не пропустить угрозу), в спам-фильтре и рассылках — Precision (не заблокировать важное письмо).',
        cultureExample:
          'При поиске редких архивных записей на национальных языках F1 показывает баланс между полнотой поиска и отсутствием мусора.',
        checkQuestion: 'Какой процент accuracy получит константная модель «всегда 0», если положительный класс составляет 2% выборки?',
        checkOptions: ['98%, хотя она не нашла ни одного нужного случая', '2%', '50%', '0%'],
        checkCorrectIndex: 0,
        checkExplanation:
          'При дисбалансе accuracy вводит в заблуждение: нужно смотреть на Precision, Recall, F1, PR-AUC и матрицу ошибок.',
      },
      {
        id: 'mld_4',
        order: 4,
        title: 'GridSearchCV и сравнение моделей (LogReg, SVM, kNN)',
        durationMinutes: 6,
        summary: 'Как честно подобрать гиперпараметры и выбрать лучшую модель без переобучения.',
        theory: [
          'Гиперпараметры задаются до обучения (например, C в LogReg/SVM, n_neighbors в kNN, max_depth в дереве).',
          'GridSearchCV перебирает сетку значений с кросс-валидацией (StratifiedKFold сохраняет баланс классов в каждом фолде).',
          'Оборачивайте препроцессинг (StandardScaler) и модель в Pipeline, иначе масштабирование вызовет утечку внутри кросс-валидации.',
        ],
        simpleAnalogy:
          'Как настройка света и звука перед премьерой: вы прогоняете сцену на нескольких составах зрителей (фолдах) и выбираете настройки, которые работают стабильно у всех.',
        codeTitle: 'Python: Pipeline + GridSearchCV',
        codeExample: `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.model_selection import GridSearchCV, StratifiedKFold

pipe = Pipeline([
    ('scaler', StandardScaler()),
    ('model', SVC()),
])

grid = GridSearchCV(
    pipe,
    param_grid={'model__C': [0.1, 1, 10], 'model__kernel': ['linear', 'rbf']},
    cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=42),
    scoring='f1',
)
grid.fit(X_train, y_train)
print('Best:', grid.best_params_, 'F1:', round(grid.best_score_, 3))`,
        businessExample:
          'Единый Pipeline позволяет честно сравнить LogReg, SVM и kNN на одной и той же метрике и разбиении без случайной удачи.',
        cultureExample:
          'Классификация жанров народных песен: подбор k и весов признаков даёт устойчивое распознавание на новых записях.',
        checkQuestion: 'Зачем помещать StandardScaler внутрь Pipeline при использовании GridSearchCV?',
        checkOptions: [
          'Чтобы масштабирование обучалось отдельно на каждом train-фолде без утечки данных',
          'Чтобы автоматически удалить все строковые колонки',
          'Чтобы заменить кросс-валидацию одним прогоном',
          'Чтобы увеличить число классов',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Pipeline гарантирует, что scaler видит только обучающую часть текущего фолда и корректно трансформирует валидационную часть.',
      },
      {
        id: 'mld_5',
        order: 5,
        title: 'Математическое моделирование (по-режиссёрски)',
        durationMinutes: 6,
        summary: 'Как объяснять предположения, адекватность и интерпретацию модели живым языком.',
        theory: [
          'Любая модель — это упрощённый сценарий реальности: у неё есть допущения (линейность, независимость ошибок, нормальность остатков).',
          'Адекватность всегда проверяют сравнением с простой базовой моделью (baseline — среднее, самый частый класс, вчерашнее значение) и через кросс-валидацию.',
          'Интерпретация признаков (коэффициенты LogReg, feature_importances_ деревьев, SHAP) объясняет, какие «роли» сильнее всего влияют на финал.',
        ],
        simpleAnalogy:
          'Режиссёрский взгляд: модель — это сценарий, признаки — актёры с разными ролями, предположения — правила сцены, а метрики показывают, держит ли спектакль внимание зала.',
        codeTitle: 'Python: сравнение с baseline и важность признаков',
        codeExample: `from sklearn.dummy import DummyClassifier
from sklearn.tree import DecisionTreeClassifier
import pandas as pd

dummy = DummyClassifier(strategy='most_frequent').fit(X_train, y_train)
tree = DecisionTreeClassifier(max_depth=4, random_state=42).fit(X_train, y_train)

print('Baseline acc:', round(dummy.score(X_test, y_test), 3))
print('Tree acc:', round(tree.score(X_test, y_test), 3))

importance = pd.Series(tree.feature_importances_, index=X_train.columns)
print(importance.sort_values(ascending=False).head(5))`,
        businessExample:
          'Перед внедрением сложного ML всегда доказывайте, что он заметно бьёт простой baseline-правил по бизнес-метрике.',
        cultureExample:
          'Модель прогноза сборов спектакля показывает, что ключевые «роли» играют день недели, площадка и число ранних регистраций.',
        checkQuestion: 'Для чего в первую очередь строят базовую модель (baseline / DummyClassifier)?',
        checkOptions: [
          'Чтобы получить точку отсчёта и доказать, что сложная модель реально лучше простого правила',
          'Чтобы сразу выложить её вместо продакшен-модели навсегда',
          'Чтобы скрыть пропуски в данных',
          'Чтобы отключить кросс-валидацию',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Baseline показывает минимальный результат, который достигается тривиальным правилом. Если модель его не превосходит, она неадекватна задаче.',
      },
    ],
  },
  {
    id: 'etl-airflow-docker',
    category: 'interview',
    categoryLabel: 'Интервью и прод',
    title: 'ETL, Airflow и Docker',
    subtitle: 'Как устроены пайплайны данных, оркестрация и воспроизводимая среда простыми словами',
    icon: 'station',
    accentHex: '#22D3EE',
    levelLabel: 'Вводный → Интервью',
    estimatedMinutes: 25,
    topicsSummary: 'ETL / ELT · Airflow DAG · Docker · Качество данных · Идемпотентность',
    lessons: [
      {
        id: 'etl_1',
        order: 1,
        title: 'ETL vs ELT простыми словами',
        durationMinutes: 5,
        summary: 'Путь данных от сырого источника до чистого дашборда и обучения модели.',
        theory: [
          'ETL (Extract → Transform → Load): сначала извлекаем, затем чистим и трансформируем на промежуточном сервере, и только потом грузим в хранилище.',
          'ELT (Extract → Load → Transform): сначала быстро загружаем сырые данные в мощное хранилище (ClickHouse, Greenplum, BigQuery), а трансформируем уже SQL-запросами (часто через dbt).',
          'Главная цель пайплайна — заменить ручное копирование CSV на надёжный повторяемый процесс.',
        ],
        simpleAnalogy:
          'ETL — это как помыть и порезать реквизит и овощи дома перед выездом на гастроли. ELT — привезти всё в большой театр и готовить уже на профессиональной кухне.',
        codeTitle: 'Архитектура типичного ELT-потока',
        codeExample: `1. Extract  : API билетной системы + CRM -> сырые JSON/CSV
2. Load     : RAW-слой в DWH (raw.tickets_2026_12_20)
3. Transform: SQL / dbt -> витрина (mart.daily_revenue)
4. Consume  : Superset-дашборд и обучение ML-модели`,
        businessExample:
          'В банках и e-commerce сырые события сначала сохраняют в RAW/Bronze-слой, чтобы при изменении логики всегда можно было пересчитать витрины.',
        cultureExample:
          'Заявки со всех площадок фестиваля автоматически стекаются в единую витрину посещаемости по республикам и спектаклям.',
        checkQuestion: 'Чем отличается подход ELT от классического ETL?',
        checkOptions: [
          'В ELT сырые данные сначала загружаются в хранилище, а трансформируются уже внутри него',
          'В ELT полностью отсутствует шаг загрузки (Load)',
          'ETL работает только в Excel',
          'ELT нельзя автоматизировать',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'ELT переносит тяжёлую трансформацию внутрь современного хранилища данных, сохраняя исходные сырые таблицы для пересчёта.',
      },
      {
        id: 'etl_2',
        order: 2,
        title: 'Слои данных и идемпотентность пайплайна',
        durationMinutes: 5,
        summary: 'Почему повторный запуск задачи не должен плодить дубли в базе.',
        theory: [
          'Популярная схема Medallion: Bronze (сырые данные как есть) → Silver (очищенные, типизированные) → Gold (готовые бизнес-витрины).',
          'Идемпотентность: если перезапустить пайплайн за ту же дату 5 раз, итог в таблице будет абсолютно одинаковым — без удвоения строк.',
          'Обычно это делают через перезапись партиции даты (INSERT OVERWRITE / DELETE WHERE dt = ... + INSERT) или UPSERT.',
        ],
        simpleAnalogy:
          'Идемпотентность — как кнопка вызова лифта: сколько бы раз вы на неё ни нажали, на этаж приедет один лифт, а не пять.',
        codeTitle: 'SQL: идемпотентное обновление за дату',
        codeExample: `BEGIN;

DELETE FROM mart.daily_sales
WHERE sale_date = '2026-12-19';

INSERT INTO mart.daily_sales (sale_date, city, revenue)
SELECT sale_date, city, SUM(amount)
FROM silver.orders
WHERE sale_date = '2026-12-19'
GROUP BY sale_date, city;

COMMIT;`,
        businessExample:
          'Если ночной расчёт упал из-за сбоя сети, инженер спокойно перезапускает его утром без риска удвоить выручку в отчёте директора.',
        cultureExample:
          'При повторном импорте статистики проданных билетов на спектакль итоговая цифра остаётся точной.',
        checkQuestion: 'Что означает идемпотентность ETL-задачи?',
        checkOptions: [
          'Повторный запуск за тот же период даёт тот же результат без дублирования данных',
          'Задача выполняется только один раз за всю жизнь проекта',
          'Задача запускается без SQL и Python',
          'Задача всегда удаляет всю базу целиком',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Идемпотентность гарантирует безопасность перезапусков при сбоях, бэкфиллах и повторной загрузке данных.',
      },
      {
        id: 'etl_3',
        order: 3,
        title: 'Apache Airflow и DAG: дирижёр пайплайна',
        durationMinutes: 5,
        summary: 'Как оркестратор следит за порядком задач, расписанием и повторами при сбое.',
        theory: [
          'Airflow — не место для тяжёлых вычислений, а дирижёр: он запускает задачи по расписанию и следит за зависимостями.',
          'DAG (Directed Acyclic Graph) — направленный граф без циклов: задача B стартует только после успешного завершения задачи A.',
          'Полезные параметры на интервью: retries (число автоповторов), retry_delay, catchup (догрузка прошлых дат), SLA и алерт в Telegram/Slack при падении.',
        ],
        simpleAnalogy:
          'Airflow — это помощник режиссёра за кулисами: он знает, что сначала поднимается занавес, потом включается свет, потом выходит актёр — и не наоборот.',
        codeTitle: 'Python: минимальный DAG в Apache Airflow',
        codeExample: `from airflow import DAG
from airflow.operators.bash import BashOperator
from datetime import datetime, timedelta

with DAG(
    dag_id='theater_daily_report',
    start_date=datetime(2026, 1, 1),
    schedule_interval='0 6 * * *',  # каждый день в 06:00
    catchup=False,
    default_args={'retries': 2, 'retry_delay': timedelta(minutes=5)},
) as dag:
    extract = BashOperator(task_id='extract_api', bash_command='python extract.py')
    transform = BashOperator(task_id='build_mart', bash_command='python transform.py')
    notify = BashOperator(task_id='send_alert', bash_command='python notify.py')

    extract >> transform >> notify`,
        businessExample:
          'Каждое утро к 9:00 Airflow сам собирает продажи за вчера, пересчитывает витрины и уведомляет команду, если источник не ответил.',
        cultureExample:
          'Цепочка подготовки афиши: скачать свежие данные площадок → обновить календарь → проверить ошибки → отправить сводку продюсеру.',
        checkQuestion: 'Какую главную роль выполняет Apache Airflow?',
        checkOptions: [
          'Оркестрация: управляет расписанием, порядком зависимостей, повторами и мониторингом задач',
          'Обучает нейросети на GPU напрямую внутри планировщика',
          'Заменяет браузер Chrome',
          'Хранит фотографии спектаклей',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Airflow организует запуск и контроль цепочек задач (DAG), делегируя сами тяжёлые вычисления базам, Spark или контейнерам.',
      },
      {
        id: 'etl_4',
        order: 4,
        title: 'Docker для аналитика и ML-инженера',
        durationMinutes: 5,
        summary: 'Зачем нужен контейнер, чтобы код одинаково запускался на ноутбуке и сервере.',
        theory: [
          'Docker решает классическую боль «у меня на компьютере работает, а на сервере упало».',
          'Image (образ) — это чертёж с Python, библиотеками и версиями. Container (контейнер) — уже запущенный экземпляр этого образа.',
          'Dockerfile описывает шаги сборки среды, а requirements.txt фиксирует точные версии pandas, scikit-learn и других пакетов.',
        ],
        simpleAnalogy:
          'Как гастрольный кофр с декорациями: всё нужное уже аккуратно упаковано внутри, и спектакль одинаково запускается в Москве, Уфе и Якутске.',
        codeTitle: 'Dockerfile для Python ML-скрипта',
        codeExample: `FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
CMD ["python", "train.py"]`,
        businessExample:
          'Один и тот же образ модели используется в CI-тестах, на стейджинге и в продакшене без конфликтов версий.',
        cultureExample:
          'Интерактивный веб-квест по народам России можно развернуть одной командой на любом сервере музея.',
        checkQuestion: 'Чем образ (Docker Image) отличается от контейнера (Docker Container)?',
        checkOptions: [
          'Образ — неизменяемый шаблон со средой и кодом, а контейнер — запущенный экземпляр этого образа',
          'Контейнер — это PDF-файл документации',
          'Образ работает только в Windows, контейнер — только в Linux',
          'Это полные синонимы без различий',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Из одного образа можно одновременно запустить несколько независимых контейнеров на разных серверах.',
      },
      {
        id: 'etl_5',
        order: 5,
        title: 'Мониторинг качества данных (Data Quality)',
        durationMinutes: 5,
        summary: 'Как ловить пустые таблицы, дубли и странные скачки до того, как это увидит бизнес.',
        theory: [
          'Четыре базовые проверки (DQ checks): полнота (нет ли пустой таблицы/резкого падения строк), уникальность (нет дублей ID), валидность (цена ≥ 0), свежесть (обновились ли данные сегодня).',
          'Инструменты: простые SQL-ассерты в Airflow, тесты dbt, Great Expectations.',
          'Лучше остановить пайплайн с понятным алертом, чем отправить руководителю сломанный график.',
        ],
        simpleAnalogy:
          'Как проверка микрофонов и реквизита за полчаса до третьего звонка: лучше найти проблему на чек-листе, чем на сцене перед полным залом.',
        codeTitle: 'SQL: базовые проверки качества данных',
        codeExample: `-- 1. Свежесть и полнота
SELECT COUNT(*) AS rows_today
FROM silver.tickets
WHERE sale_date = CURRENT_DATE - 1;  -- ожидаем > 100

-- 2. Дубликаты первичного ключа
SELECT ticket_id, COUNT(*)
FROM silver.tickets
GROUP BY ticket_id
HAVING COUNT(*) > 1;  -- ожидаем 0 строк

-- 3. Невозможные значения
SELECT COUNT(*) FROM silver.tickets WHERE price < 0;`,
        businessExample:
          'Если внешний провайдер вдруг начал присылать NULL вместо города, алерт сработает за 5 минут, а не через неделю на совете директоров.',
        cultureExample:
          'Проверка реестра заявок на фестиваль сразу отлавливает двойные регистрации и опечатки в датах.',
        checkQuestion: 'Какая проверка относится к контролю «свежести» (freshness) данных?',
        checkOptions: [
          'Убедиться, что максимальная дата загрузки в таблице соответствует ожидаемому дню/часу',
          'Посчитать количество цветов на дашборде',
          'Перевести названия колонок на английский',
          'Увеличить размер диска',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Свежесть показывает, что пайплайн не застрял и в витрине лежат актуальные данные за нужный период.',
      },
    ],
  },
  {
    id: 'spark-distributed',
    category: 'interview',
    categoryLabel: 'Интервью и прод',
    title: 'Spark и распределённая обработка',
    subtitle: 'Как анализировать терабайты параллельно: Driver, Executor, DataFrame и Shuffle',
    icon: 'galaxy',
    accentHex: '#A78BFA',
    levelLabel: 'Вводный → Интервью',
    estimatedMinutes: 25,
    topicsSummary: 'Spark vs pandas · Driver / Executor · RDD / DataFrame · Shuffle · Parquet',
    lessons: [
      {
        id: 'spk_1',
        order: 1,
        title: 'Зачем нужен Spark и чем он отличается от pandas',
        durationMinutes: 5,
        summary: 'Когда хватает одного ноутбука, а когда пора звать целую труппу серверов.',
        theory: [
          'pandas работает в оперативной памяти одной машины — он удобен для таблиц до нескольких гигабайт.',
          'Apache Spark делит огромные данные (сотни ГБ и ТБ) на части (партиции) и обрабатывает их параллельно на кластере из множества серверов.',
          'Spark использует ленивые вычисления (lazy evaluation): он сначала строит оптимальный план, а вычисляет только при вызове action (show, count, write).',
        ],
        simpleAnalogy:
          'Режиссёрская аналогия: pandas — это один гениальный актёр на сцене (быстро, если текст небольшой). Spark — целая труппа театра: каждый учит и играет свой кусок сценария одновременно.',
        codeTitle: 'PySpark: первый ленивый запрос',
        codeExample: `from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.appName('analytics').getOrCreate()

# Трансформации (ленивые — пока ничего не считается)
df = spark.read.parquet('s3://data/events.parquet')
summary = (
    df.filter(F.col('event_type') == 'purchase')
      .groupBy('region')
      .agg(F.sum('amount').alias('total_revenue'))
)

# Action — запускает распределённое вычисление на кластере
summary.show(10)`,
        businessExample:
          'Пересчёт транзакций всех клиентов банка за год не поместится в RAM ноутбука, но за минуты обрабатывается кластером Spark.',
        cultureExample:
          'Индексация сотен тысяч оцифрованных архивных аудиозаписей и текстов со всех музеев страны.',
        checkQuestion: 'В какой момент Spark фактически запускает вычисления по цепочке трансформаций?',
        checkOptions: [
          'При вызове action (например, show(), count(), collect(), write())',
          'Сразу при импорте библиотеки',
          'После каждого вызова filter()',
          'Только при выключении компьютера',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Благодаря ленивым вычислениям Spark оптимизирует весь граф операций (через Catalyst Optimizer) перед реальным запуском.',
      },
      {
        id: 'spk_2',
        order: 2,
        title: 'Архитектура Spark: Driver и Executors',
        durationMinutes: 5,
        summary: 'Кто раздаёт задачи, кто их реально считает и почему опасен collect().',
        theory: [
          'Driver — мозг приложения: хранит SparkSession, строит план выполнения (DAG) и раздаёт задачи воркерам.',
          'Executors — рабочие процессы на узлах кластера: каждый обрабатывает свои партиции данных и хранит кэш.',
          'Если вызвать collect() на огромной таблице, все данные с экзекьюторов полетят в память одного Driver и вызовут ошибку OutOfMemory (OOM).',
        ],
        simpleAnalogy:
          'Driver — это режиссёр с партитурой в зале, а Executors — актёры на сцене. Если заставить всех актёров одновременно запрыгнуть на стул режиссёра (collect), стул сломается.',
        codeTitle: 'Безопасный просмотр результата вместо collect()',
        codeExample: `# ПЛОХО на больших данных (риск OOM на Driver):
# rows = huge_df.collect()

# ХОРОШО: берём только первые строки или сохраняем на диск
huge_df.show(20)
sample_rows = huge_df.limit(100).toPandas()
huge_df.write.mode('overwrite').parquet('s3://mart/result/')`,
        businessExample:
          'На интервью часто спрашивают: «упал Driver с OOM — что проверишь?» Первый ответ — collect(), toPandas() без лимита или broadcast слишком большой таблицы.',
        cultureExample:
          'Координация подготовки масштабного фестиваля: продюсер (Driver) распределяет задачи сценам (Executors), а не делает всю работу сам.',
        checkQuestion: 'Чем опасен вызов df.collect() на таблице размером 500 ГБ?',
        checkOptions: [
          'Все данные отправятся в память одного Driver и вызовут переполнение памяти (OOM)',
          'Удалятся исходные файлы на диске',
          'Таблица автоматически сожмётся в 1 КБ',
          'Ничем — это самый быстрый способ просмотра',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'collect() стягивает все партиции с кластера в память Driver. Используйте show(), limit() или write для больших таблиц.',
      },
      {
        id: 'spk_3',
        order: 3,
        title: 'RDD, DataFrame и формат Parquet',
        durationMinutes: 5,
        summary: 'Почему в работе почти всегда выбирают DataFrame и колоночное хранение Parquet.',
        theory: [
          'RDD — низкоуровневая коллекция объектов Python/JVM без схемы и оптимизатора. Используется редко, когда нужна нестандартная логика.',
          'DataFrame — распределённая таблица со схемой столбцов. Оптимизатор Catalyst перестраивает план, отбрасывает ненужные колонки и ускоряет работу в разы.',
          'Parquet — колоночный сжатый формат: если запросу нужны только 2 колонки из 50, Spark прочитает с диска только эти 2 колонки (column pruning).',
        ],
        simpleAnalogy:
          'CSV — это длинный свиток, который приходится раскручивать весь. Parquet — шкаф с ящиками по темам: открываете только нужный ящик.',
        codeTitle: 'PySpark: запись и чтение партиционированного Parquet',
        codeExample: `df.write.mode('overwrite') \\
  .partitionBy('year', 'month') \\
  .parquet('s3://warehouse/sales_parquet/')

# Прочитаются только файлы за 2026/12 и только 2 колонки
dec_sales = (
    spark.read.parquet('s3://warehouse/sales_parquet/')
         .filter((F.col('year') == 2026) & (F.col('month') == 12))
         .select('city', 'revenue')
)`,
        businessExample:
          'Переход витрин с CSV на Parquet уменьшает объём хранилища в 4–10 раз и ускоряет SQL/Spark-запросы на порядок.',
        cultureExample:
          'Архив билетов, разбитый по годам и регионам, позволяет мгновенно открыть статистику одного региона за месяц.',
        checkQuestion: 'В чём главное преимущество DataFrame перед RDD в Apache Spark?',
        checkOptions: [
          'Наличие схемы данных и автоматическая оптимизация запросов через Catalyst Optimizer',
          'DataFrame умеет работать только с текстовыми файлами',
          'DataFrame не поддерживает SQL-операции',
          'DataFrame всегда хранится на одном компьютере',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'DataFrame знает типы и названия колонок, что позволяет Spark оптимизировать порядок фильтров, чтение Parquet и память.',
      },
      {
        id: 'spk_4',
        order: 4,
        title: 'Shuffle, партиции и Broadcast Join',
        durationMinutes: 5,
        summary: 'Почему джойны тормозят и как ускорить соединение большой таблицы с маленьким справочником.',
        theory: [
          'Узкие трансформации (filter, select, withColumn) выполняются внутри каждой партиции без пересылки по сети.',
          'Широкие трансформации (groupBy, join, distinct) вызывают Shuffle — дорогую пересылку данных между узлами по сети и запись на диск.',
          'Если соединяете огромную таблицу с маленьким справочником (до ~10–50 МБ), используйте Broadcast Join: копия справочника рассылается всем экзекьюторам, и Shuffle не нужен.',
        ],
        simpleAnalogy:
          'Broadcast Join — это как раздать каждому актёру по копии маленькой шпаргалки с городами, чтобы они не бегали через всю сцену за одной тетрадкой (Shuffle).',
        codeTitle: 'PySpark: Broadcast Join для справочника',
        codeExample: `from pyspark.sql.functions import broadcast

# events — миллиарды строк, cities — маленький справочник
joined = events.join(
    broadcast(cities),
    on='city_id',
    how='left'
)`,
        businessExample:
          'Обогащение миллиардов кликов таблицей из 150 филиалов ускоряется с 20 минут до 40 секунд благодаря broadcast.',
        cultureExample:
          'Присоединение короткого справочника 10 народов и их регионов к огромной таблице просмотров сайта.',
        checkQuestion: 'Когда стоит применять Broadcast Join в Spark?',
        checkOptions: [
          'При соединении большой таблицы с маленьким справочником, который помещается в память',
          'Когда обе таблицы весят по 2 терабайта',
          'Вместо фильтрации WHERE',
          'Только при записи в CSV',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Broadcast копирует маленькую таблицу на каждый Executor, полностью устраняя дорогой Shuffle большой таблицы.',
      },
      {
        id: 'spk_5',
        order: 5,
        title: 'Перекос данных (Data Skew) и кэширование',
        durationMinutes: 5,
        summary: 'Как не дать одной задаче «завесить» 99 остальных и когда нужен cache().',
        theory: [
          'Data Skew возникает, когда 80% ключей одинаковы (например, NULL или user_id = 0): один Executor пашет час, остальные простаивают.',
          'Решение: заранее фильтровать NULL/мусорные ключи, включать Adaptive Query Execution (AQE) или применять «соление» ключей (salting).',
          'cache() / persist() полезны, когда один и тот же отфильтрованный DataFrame используется несколько раз подряд; после работы вызывайте unpersist().',
        ],
        simpleAnalogy:
          'Если 90 зрителей выстроились в одну кассу, а соседние 5 пустуют — спектакль задерживается из-за перекоса очереди.',
        codeTitle: 'PySpark: фильтрация перекоса и переиспользование кэша',
        codeExample: `spark.conf.set('spark.sql.adaptive.enabled', 'true')
spark.conf.set('spark.sql.adaptive.skewJoin.enabled', 'true')

clean_df = events.filter(F.col('user_id').isNotNull()).cache()
metric_a = clean_df.groupBy('region').count()
metric_b = clean_df.groupBy('device').agg(F.avg('duration'))
clean_df.unpersist()`,
        businessExample:
          'В логах авторизаций гостевые события с NULL user_id часто ломают джойн — их отделение перед join экономит часы кластера.',
        cultureExample:
          'Кэширование очищенного реестра зрителей, если по нему строятся сразу три отчёта: по городам, по возрастам и по жанрам.',
        checkQuestion: 'Какой признак чаще всего указывает на перекос данных (Data Skew) в Spark UI?',
        checkOptions: [
          '199 задач завершились за секунды, а 1 задача выполняется очень долго или падает по памяти',
          'Все задачи завершились одновременно за 1 секунду',
          'Не загружается шрифт в браузере',
          'В таблице только строковые колонки',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Один «горячий» ключ отправляет почти все данные в одну партицию, перегружая единственный Executor.',
      },
    ],
  },
  {
    id: 'llm-eval-prod',
    category: 'interview',
    categoryLabel: 'Интервью и прод',
    title: 'Продакшен ML, LLM и промпты',
    subtitle: 'Дрейф моделей в проде, LLM-as-a-judge, галлюцинации, промпты и AI-агенты',
    icon: 'ufo',
    accentHex: '#2DD4BF',
    levelLabel: 'Средний → Интервью',
    estimatedMinutes: 25,
    topicsSummary: 'Дрейф (PSI) · LLM-as-a-judge · Галлюцинации · Промпты · AI-агенты',
    lessons: [
      {
        id: 'llm_1',
        order: 1,
        title: 'Оценка ML-модели в продакшене и дрейф данных',
        durationMinutes: 5,
        summary: 'Почему модель с F1 = 0.92 на тесте может деградировать через три месяца работы.',
        theory: [
          'В продакшене истинные метки часто приходят с задержкой (например, вернёт ли клиент кредит — узнаём через 3 месяца).',
          'Поэтому мониторят прокси-сигналы: распределение входных признаков (Data Drift, метрики PSI / KS-тест), распределение предсказаний модели и технические метрики (latency, ошибки).',
          'Concept Drift — когда меняется сама связь между признаками и ответом (например, кризис или резкая смена привычек аудитории).',
        ],
        simpleAnalogy:
          'Даже лучший спектакль со временем теряет отклик, если поменялось поколение зрителей. Режиссёр смотрит на зал каждый вечер, а не только на рецензию с премьеры.',
        codeTitle: 'Python: идея расчёта PSI (стабильность распределения)',
        codeExample: `import numpy as np

def calculate_psi(expected_pct, actual_pct, eps=1e-6):
    e = np.clip(expected_pct, eps, 1)
    a = np.clip(actual_pct, eps, 1)
    return float(np.sum((a - e) * np.log(a / e)))

# Пример ориентира:
# PSI < 0.1  — распределение стабильно
# 0.1..0.25  — умеренный сдвиг, стоит проверить
# PSI > 0.25 — сильный дрейф, пора переобучать`,
        businessExample:
          'Банки автоматически следят за PSI всех признаков скоринга: при скачке выше 0.25 запускают проверку источника и план переобучения.',
        cultureExample:
          'Рекомендатор мероприятий летом должен учитывать рост туристического трафика и отпуска местных жителей.',
        checkQuestion: 'Чем Data Drift отличается от Concept Drift?',
        checkOptions: [
          'При Data Drift меняется распределение входных данных, а при Concept Drift — сама зависимость между признаками и целевой переменной',
          'Data Drift бывает только в SQL',
          'Concept Drift не влияет на качество модели',
          'Это одно и то же',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'В первом случае изменилась аудитория/вход (например, стали приходить более молодые клиенты), во втором — изменились правила мира (одинаковые клиенты стали вести себя иначе).',
      },
      {
        id: 'llm_2',
        order: 2,
        title: 'LLM-as-a-judge и валидация автооценщиков',
        durationMinutes: 5,
        summary: 'Как оценивать свободные ответы нейросети и почему судью тоже нужно проверять.',
        theory: [
          'Для текстов обычные accuracy и F1 не подходят — используют «золотой набор» (golden dataset), ручную оценку и автоматического судью (LLM-as-a-judge) по чёткой рубрике (1–5 баллов).',
          'У LLM-судьи есть смещения: любит более длинные ответы (verbosity bias), зависит от порядка вариантов (position bias) и может подсуживать «своему» семейству моделей.',
          'Обязательный шаг валидации — сверить оценки LLM-судьи с разметкой людей (например, корреляция Спирмена или Cohen’s Kappa на 100–200 примерах).',
        ],
        simpleAnalogy:
          'Как жюри на театральном фестивале: прежде чем доверять новому критику весь сезон, режиссёр сверяет его баллы на 10 спектаклях с оценками опытного худсовета.',
        codeTitle: 'Шаблон промпта для LLM-as-a-judge с рубрикой',
        codeExample: `Роль: Строгий эксперт-оценщик.
Задача: Оцени ответ по критерию «точность фактов» от 1 до 5.
Шкала:
1 — есть выдуманные факты или противоречия источнику
3 — основная мысль верна, есть неточности
5 — все факты подтверждаются контекстом, без выдумок

Верни JSON: {"score": int, "reason": "кратко"}`,
        businessExample:
          'Автоматический судья проверяет тысячи ответов банковского ассистента ежедневно, а аналитики раз в неделю вручную калибруют выборку.',
        cultureExample:
          'Проверка чат-гида по мифологии народов России: LLM-судья сверяет, не перепутаны ли персонажи марийских, алтайских и бурятских сказаний.',
        checkQuestion: 'Как правильно валидировать работу LLM-as-a-judge перед тем, как доверять его оценкам?',
        checkOptions: [
          'Сравнить оценки LLM-судьи с разметкой живых экспертов на контрольной выборке и измерить согласованность',
          'Попросить ту же модель ответить «ты уверен?»',
          'Запустить один случайный запрос и поверить на слово',
          'Удалить рубрику оценивания',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Автоматический судья полезен только после калибровки против «золотого» набора, размеченного людьми.',
      },
      {
        id: 'llm_3',
        order: 3,
        title: 'Галлюцинации, groundedness и ручная проверка',
        durationMinutes: 5,
        summary: 'Какие ошибки допускают LLM и как проверять ответы и сгенерированный код.',
        theory: [
          'Галлюцинация — уверенный, но выдуманный факт (несуществующая библиотека, цифра или ссылка).',
          'В RAG-системах проверяют отдельно поиск (Recall@K: нашли ли нужный документ) и ответ (Faithfulness/Groundedness: опирается ли ответ только на найденный текст).',
          'Практическое правило инженера: код от ИИ всегда запускайте и тестируйте, расчёты пересчитывайте в Pandas, факты сверяйте с документацией.',
        ],
        simpleAnalogy:
          'Как актёр, забывший текст и красиво импровизирующий не по сюжету: звучит убедительно, но режиссёр всегда сверяет с пьесой.',
        codeTitle: 'Чек-лист проверки результата от ИИ',
        codeExample: `1. Код        -> запустить локально + проверить edge-cases (пустой вход, NULL)
2. Цифры      -> пересчитать независимо в Pandas / SQL
3. UI / вёрстка -> открыть на мобильной и десктопной ширине
4. Факты      -> сверить с первоисточником / документацией`,
        businessExample:
          'В поддержке клиентов ответ без ссылки на внутреннюю базу знаний (source citation) блокируется или отправляется оператору.',
        cultureExample:
          'В культурных проектах исторические даты и имена духов проверяются по академическим источникам, а не по первому ответу модели.',
        checkQuestion: 'Какая метрика в RAG-системе показывает, что ответ LLM строго опирается на найденный документ и не выдумывает факты?',
        checkOptions: ['Faithfulness (Groundedness)', 'Размер шрифта ответа', 'Количество токенов в системном промпте', 'Число коммитов в Git'],
        checkCorrectIndex: 0,
        checkExplanation:
          'Faithfulness (достоверность опоры на контекст) проверяет, подтверждается ли каждое утверждение ответа документами из базы знаний.',
      },
      {
        id: 'llm_4',
        order: 4,
        title: 'Промпт-инжиниринг и декомпозиция задач',
        durationMinutes: 5,
        summary: 'Как управлять контекстом LLM через роль, ограничения, примеры и пошаговый план.',
        theory: [
          'Сильный промпт состоит из 4 блоков: Роль, Задача и контекст, Ограничения (чего не делать), Формат вывода (JSON, таблица, список).',
          'Техника few-shot (2–3 примера «вход → идеальный выход») часто работает надёжнее длинного описания правил.',
          'Декомпозиция «план → реализация → проверка» резко снижает ошибки на сложных задачах по коду и аналитике.',
        ],
        simpleAnalogy:
          'Как постановка задачи актёру: не «сыграй хорошо», а «ты уставший капитан (роль), скажи две фразы без крика (ограничения) и посмотри на экран (формат)».',
        codeTitle: 'Структура рабочего промпта для аналитика',
        codeExample: `Роль: Senior SQL-аналитик (PostgreSQL).
Задача: Напиши запрос, считающий долю повторных покупок по месяцам.
Ограничения: Не используй SELECT *, учитывай NULL в user_id.
Формат: Сначала 2 строки плана, затем SQL-код, затем 1 тест-кейс.`,
        businessExample:
          'Стандартизированные шаблоны промптов позволяют команде получать стабильный структурированный JSON вместо свободного текста.',
        cultureExample:
          'Генерация вариантов афиши и сценария квеста строго по утверждённому глоссарию и тону бренда.',
        checkQuestion: 'Какой приём обычно сильнее всего повышает стабильность формата ответа LLM?',
        checkOptions: [
          'Добавить ограничения, явный формат вывода и 2–3 примера few-shot',
          'Писать всё заглавными буквами без структуры',
          'Убрать из промпта описание задачи',
          'Задавать 10 разных вопросов в одном предложении без разделителей',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Конкретный формат и пара качественных примеров задают модели чёткий ориентир и снижают количество ошибок.',
      },
      {
        id: 'llm_5',
        order: 5,
        title: 'AI-агенты и мультиагентные системы',
        durationMinutes: 5,
        summary: 'Чем агент отличается от обычного чата и как делят роли между несколькими агентами.',
        theory: [
          'Обычный чат отвечает за один шаг текстом. AI-агент работает в цикле: планирует шаг → вызывает инструмент (SQL, API, код, поиск) → смотрит на результат → исправляется.',
          'В мультиагентных системах роли разделяют (например: Исследователь собирает факты, Исполнитель пишет код, Ревьюер ищет ошибки).',
          'Для надёжности нужны ограничения: лимит шагов (max iterations), валидация аргументов инструментов, логирование и подтверждение человека для критичных действий (human-in-the-loop).',
        ],
        simpleAnalogy:
          'Обычный чат — это монолог-справка. Мультиагентная система — маленькая труппа: драматург пишет текст, актёр играет, критик проверяет и возвращает на доработку.',
        codeTitle: 'Схема мультиагентного цикла',
        codeExample: `Задача пользователя
   └─> [Планировщик] разбивает на подзадачи
         ├─> [SQL-агент] пишет и запускает запрос к БД
         ├─> [Аналитик-агент] проверяет выбросы и NULL
         └─> [Ревьюер] сверяет цифры с вопросом
   └─> Итоговый проверенный ответ человеку`,
        businessExample:
          'Агент в поддержке сначала ищет статус заказа через API, потом проверяет правила возврата и только затем готовит черновик ответа.',
        cultureExample:
          'Помощник продюсера спектакля: один шаг подбирает референсы по теме, второй проверяет хронометраж, третий формирует смету.',
        checkQuestion: 'Главное отличие AI-агента от обычного одношагового запроса к LLM?',
        checkOptions: [
          'Агент может пошагово планировать, вызывать внешние инструменты (API, БД, код) и корректировать действия по результату',
          'Агент работает без интернета и без промптов',
          'Агент всегда отвечает одним словом',
          'Агент запрещает использовать проверку человеком',
        ],
        checkCorrectIndex: 0,
        checkExplanation:
          'Инструменты и цикл обратной связи позволяют агенту решать многошаговые практические задачи, а не только генерировать текст.',
      },
    ],
  },
];
