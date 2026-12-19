import { Realm, TopicId } from '../types/game';

export const TOPIC_LABELS: Record<TopicId, string> = {
  ml_ds: 'ML и Data Science',
  sql_etl: 'SQL и ETL',
  spark_hadoop: 'Spark, Hadoop и Hive',
  json_python: 'JSON и Python',
  git: 'Git и версионирование',
};

export const REALMS: Realm[] = [
  {
    id: 'mari',
    name: 'Марийцы',
    region: 'Поволжье · Священная роща Кӱсото',
    symbolName: 'Знак Древа и Солнца',
    guardian: 'Ош Поро Кугу Юмо',
    topicLabel: 'Нейросети и основы ML',
    topicId: 'ml_ds',
    loreSummary:
      'В марийских священных рощах Кӱсото каждая ветвь берёзы хранит порядок мира, подобно слоям свёрточной сети, выделяющим образ из космического шума.',
    accentHex: '#B6FF00',
  },
  {
    id: 'khakas',
    name: 'Хакасы',
    region: 'Минусинская котловина · Степные стелы',
    symbolName: 'Солярный знак Тӱӱр',
    guardian: 'Дух Неба Тигір',
    topicLabel: 'Снижение размерности и метрики',
    topicId: 'ml_ds',
    loreSummary:
      'Как древние камни-менгиры Хакасии сводят бескрайнюю степь к главным линиям горизонта, метод главных компонент оставляет лишь суть данных.',
    accentHex: '#FFE600',
  },
  {
    id: 'altai',
    name: 'Алтайцы',
    region: 'Золотые горы · Белуха Кадын-Бажы',
    symbolName: 'Орнамент «Кочкор»',
    guardian: 'Ульгень',
    topicLabel: 'Валидация и гиперпараметры',
    topicId: 'ml_ds',
    loreSummary:
      'Прежде чем взойти на перевал, алтайский путник проверяет тропу на нескольких склонах — так и кросс-валидация испытывает модель на разных выборках.',
    accentHex: '#00F5FF',
  },
  {
    id: 'russian',
    name: 'Русские',
    region: 'Север и Поозерье · Беловодье',
    symbolName: 'Солнечный оберег Сирин',
    guardian: 'Птица Сирин',
    topicLabel: 'SQL-запросы и соединения',
    topicId: 'sql_etl',
    loreSummary:
      'На распутье у вещего камня выбирают верную дорогу с помощью WHERE и JOIN — так аналитик соединяет разрозненные таблицы в единую звёздную летопись.',
    accentHex: '#FF2A9D',
  },
  {
    id: 'tuvan',
    name: 'Тувинцы',
    region: 'Центр Азии · Перевал Оваа',
    symbolName: 'Конь ветра Хей-Аът',
    guardian: 'Духи гор Ээзи',
    topicLabel: 'Apache Spark и агрегации',
    topicId: 'spark_hadoop',
    loreSummary:
      'Многоголосное пение хоомей звучит сразу в нескольких регистрах, как кластер Spark параллельно сводит потоки партиций через reduce и aggregate.',
    accentHex: '#38F9FF',
  },
  {
    id: 'komi',
    name: 'Коми',
    region: 'Северная тайга · Пермский край',
    symbolName: 'Пермский звериный стиль',
    guardian: 'Пера-богатырь',
    topicLabel: 'Hadoop и файловая система HDFS',
    topicId: 'spark_hadoop',
    loreSummary:
      'Таёжные амбары коми на сваях берегут припасы от стихий на многих узлах стоянки — так же распределённо HDFS хранит блоки больших данных.',
    accentHex: '#00FF9C',
  },
  {
    id: 'bashkir',
    name: 'Башкиры',
    region: 'Южный Урал · Хребет Шульган-Таш',
    symbolName: 'Тамга крылатого Акбузата',
    guardian: 'Урал-Батыр',
    topicLabel: 'ETL-конвейеры и Apache Hive',
    topicId: 'spark_hadoop',
    loreSummary:
      'В эпосе «Урал-Батыр» чистые воды живого источника собираются из ручьёв — так ETL извлекает, очищает и укладывает данные в хранилища Hive.',
    accentHex: '#FF7B00',
  },
  {
    id: 'kumyk',
    name: 'Кумыки',
    region: 'Прикаспий · Предгорья Дагестана',
    symbolName: 'Кумыкская золотая вязь',
    guardian: 'Богатырь Нарт',
    topicLabel: 'JSON, YAML и структуры данных',
    topicId: 'json_python',
    loreSummary:
      'Симметричный узор кумыкской вязи переплетает ключ и значение в строгом порядке — подобно скобкам JSON и отступам YAML в обмене данными.',
    accentHex: '#C77DFF',
  },
  {
    id: 'ossetian',
    name: 'Осетины',
    region: 'Кавказ · Горная Алания',
    symbolName: 'Трёхлучевое колесо Уастырджи',
    guardian: 'Сатана и Нарты',
    topicLabel: 'Python и анализ данных',
    topicId: 'json_python',
    loreSummary:
      'Мудрая Сатана из Нартского эпоса превращает хаос в ясный расчёт — так Python, NumPy и pandas укрощают таблицы и векторы.',
    accentHex: '#FF3E7F',
  },
  {
    id: 'buryat',
    name: 'Буряты',
    region: 'Священный Байкал · Баргузин',
    symbolName: 'Узел бесконечности «Улзы»',
    guardian: 'Небесный Гэсэр',
    topicLabel: 'Git и история изменений',
    topicId: 'git',
    loreSummary:
      'Непрерывный орнамент «улзы» хранит память о каждом витке судьбы, как история коммитов Git бережёт каждую ветку и правку аналитика.',
    accentHex: '#2EF2D6',
  },
];

export const REALM_MAP: Record<string, Realm> = Object.fromEntries(
  REALMS.map((r) => [r.id, r])
);
