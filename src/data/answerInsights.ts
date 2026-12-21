import { AnswerInsight, Question, RealmId } from '../types/game';
import { CONCEPT_LIBRARY, ConceptEntry, FALLBACK_BY_TOPIC } from './insightConcepts';
import { QUESTION_INSIGHT_OVERRIDES } from './insightOverrides';
import { REALM_MAP } from './realms';

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г'];

interface RealmCultureProfile {
  theaterScene: string;
  archiveArtifact: string;
  craftOrSound: string;
  festivalOrSite: string;
}

const REALM_PROFILES: Record<RealmId, RealmCultureProfile> = {
  mari: {
    theaterScene: 'в световой постановке о священной роще Кӱсото, где ветви берёз реагируют на голоса и шаги зрителей',
    archiveArtifact: 'марийской геометрической вышивки, напевов и сказаний о Юмо',
    craftOrSound: 'волынку шӱвыр, гусли кӱсле и ромбовидные орнаменты',
    festivalOrSite: 'праздников Пеледыш пайрем и троп Поволжья',
  },
  khakas: {
    theaterScene: 'в степном иммерсивном зале с проекциями каменных стел и звёздного неба Хакасии',
    archiveArtifact: 'хакасских наскальных петроглифов и сказаний хайджи',
    craftOrSound: 'горловое пение хай и звучание чатхана',
    festivalOrSite: 'праздника Тун пайрам и Минусинской котловины',
  },
  altai: {
    theaterScene: 'в купольном спектакле-восхождении к горе Белухе (Кадын-Бажы) с живым пространственным звуком',
    archiveArtifact: 'алтайских сказаний о богатыре Маадай-Кара и орнаментов «кочкор»',
    craftOrSound: 'инструмент топшуур и эпос кай',
    festivalOrSite: 'праздника Эл-Ойын и маршрутов Золотых гор Алтая',
  },
  russian: {
    theaterScene: 'в интерактивной постановке о Беловодье и вещем камне, где зрители сами выбирают ветку сюжета',
    archiveArtifact: 'северных былин, домовой резьбы, вологодского кружева и хохломы',
    craftOrSound: 'гусли, хороводы и роспись птиц Сирин и Алконост',
    festivalOrSite: 'ярмарок Русского Севера, Поозерья и Золотого кольца',
  },
  tuvan: {
    theaterScene: 'в аудиовизуальном перформансе у перевала Оваа, где многоголосие хоомей управляет лазерами',
    archiveArtifact: 'тувинских напевов хоомей, каменной резьбы чонар-даш и карт кочевий',
    craftOrSound: 'хоомей, игил и конские знаки хей-аът',
    festivalOrSite: 'праздника Наадым и центра Азии в Кызыле',
  },
  komi: {
    theaterScene: 'в таёжной комнате-лабиринте с проекциями пермского звериного стиля и легенд о Пере-богатыре',
    archiveArtifact: 'памятников пермского звериного стиля, коми сказок и северной вышивки',
    craftOrSound: 'звучание чипсана, резьбу по дереву и таёжные песни',
    festivalOrSite: 'праздника Усть-Цилемской горки и этнопарков Коми',
  },
  bashkir: {
    theaterScene: 'в спектакле по эпосу «Урал-Батыр» с движущимися проекциями пещеры Шульган-Таш и крылатого Акбузата',
    archiveArtifact: 'башкирских тамг, узоров войлока, легенд и наскальной живописи Каповой пещеры',
    craftOrSound: 'звучание курая, кубыза и башкирский эпос кубаир',
    festivalOrSite: 'Сабантуя и маршрутов Южного Урала',
  },
  kumyk: {
    theaterScene: 'в интерактивной гостиной Прикаспия, где кумыкская золотая вязь оживает от прикосновения зрителей',
    archiveArtifact: 'кумыкских пословиц, нартских сказаний и орнаментов золотного шитья',
    craftOrSound: 'агач-кумуз, танцы и традиционную кавказскую вышивку',
    festivalOrSite: 'фестивалей народного творчества Дагестана и прикаспийских маршрутов',
  },
  ossetian: {
    theaterScene: 'в масштабном шоу по Нартскому эпосу с летающей сферой — трёхлучевым колесом Уастырджи',
    archiveArtifact: 'текстов Нартского эпоса, осетинских мелодий и фамильных башенных записей',
    craftOrSound: 'осетинскую гармонику фандыр и танец симд',
    festivalOrSite: 'праздников горной Алании и маршрутов Кавказа',
  },
  buryat: {
    theaterScene: 'в космическом зале над голографическим Байкалом, где узел «улзы» связывает судьбы героев и зрителей',
    archiveArtifact: 'сказаний о небесном Гэсэре, бурятской каллиграфии и орнаментов «улзы»',
    craftOrSound: 'моринхур, ёхор и сказания улигершинов',
    festivalOrSite: 'Сагаалгана, Сурхарбана и экотуров по Байкалу',
  },
};

interface ResolvedConcept {
  title: string;
  whatIsIt: string;
  simpleExplanation: string;
  businessAndLife: string;
  theaterAngle: string;
  cultureAngle: string;
  fromOptionOverride: boolean;
}

function isExcluded(entry: ConceptEntry, text: string): boolean {
  return Boolean(entry.exclude && entry.exclude.some((re) => re.test(text)));
}

const BROAD_CONCEPT_KEYS = new Set([
  'sql_select_basic',
  'git_commit_branch',
  'python_basics',
  'spark_catalyst_lazy',
  'hadoop_hdfs_consensus',
  'ml_paradigms',
  'ab_experiment_design',
]);

function scoreConceptForQuestion(entry: ConceptEntry, question: Question): number {
  const topicText = question.topicName;
  const promptText = question.prompt;
  const combined = `${topicText} ${promptText}`;

  if (isExcluded(entry, combined)) {
    return -100;
  }

  let score = 0;
  let topicHits = 0;
  let promptHits = 0;

  for (const re of entry.patterns) {
    if (re.test(topicText)) topicHits++;
    if (re.test(promptText)) promptHits++;
  }

  if (topicHits === 0 && promptHits === 0) {
    return 0;
  }

  score += topicHits * 8 + promptHits * 5;

  if (entry.topics && entry.topics.length > 0) {
    if (entry.topics.includes(question.topicId)) {
      score += 4;
    } else {
      score -= 6;
    }
  }

  if (BROAD_CONCEPT_KEYS.has(entry.key)) {
    score -= 8;
  }

  return score;
}

function scoreConceptForOption(entry: ConceptEntry, question: Question, optionText: string): number {
  const cleanOpt = optionText.trim();
  if (!cleanOpt || cleanOpt.length > 90) {
    return 0;
  }
  if (isExcluded(entry, `${question.prompt} ${cleanOpt}`)) {
    return -100;
  }
  // Avoid letting unrelated topic concepts hijack short distractors like "Multi-List"
  if (entry.topics && entry.topics.length > 0 && !entry.topics.includes(question.topicId)) {
    return 0;
  }

  let hits = 0;
  for (const re of entry.patterns) {
    if (re.test(cleanOpt)) hits++;
  }
  if (hits === 0) return 0;

  // Prefer concise term-like options over long explanatory sentences
  const brevityBonus = cleanOpt.length <= 42 ? 3 : 1;
  return hits * 4 + brevityBonus;
}

function findBestConcept(question: Question, optionText: string): ResolvedConcept {
  const override = QUESTION_INSIGHT_OVERRIDES[question.id];
  if (override) {
    return {
      ...override,
      fromOptionOverride: false,
    };
  }

  // 1) Best concept matching the question itself (topicName + prompt)
  let bestQ: ConceptEntry | null = null;
  let bestQScore = 0;

  for (const entry of CONCEPT_LIBRARY) {
    const s = scoreConceptForQuestion(entry, question);
    if (s > bestQScore) {
      bestQScore = s;
      bestQ = entry;
    }
  }

  // 2) Check if the clicked option is itself a distinct, specific concept term
  //    (e.g., clicking "RMSE" or "ROC-AUC" inside a metrics comparison question)
  let bestOpt: ConceptEntry | null = null;
  let bestOptScore = 0;

  for (const entry of CONCEPT_LIBRARY) {
    const s = scoreConceptForOption(entry, question, optionText);
    if (s > bestOptScore) {
      bestOptScore = s;
      bestOpt = entry;
    }
  }

  // Use the option concept when it's clearly a named term (different from the question's main concept)
  // AND the question didn't already have an ultra-strong exact topic lock to a specific interview/soft-skill concept.
  const useOption =
    bestOpt &&
    bestOptScore >= 7 &&
    bestOpt.key !== bestQ?.key &&
    bestQ?.key !== 'interview_star' &&
    bestQ?.key !== 'interview_no_exp' &&
    bestQ?.key !== 'formats_json_csv';

  if (useOption && bestOpt) {
    return {
      title: bestOpt.title,
      whatIsIt: bestOpt.whatIsIt,
      simpleExplanation: bestOpt.simpleExplanation,
      businessAndLife: bestOpt.businessAndLife,
      theaterAngle: bestOpt.theaterAngle,
      cultureAngle: bestOpt.cultureAngle,
      fromOptionOverride: true,
    };
  }

  if (bestQ) {
    return {
      title: bestQ.title,
      whatIsIt: bestQ.whatIsIt,
      simpleExplanation: bestQ.simpleExplanation,
      businessAndLife: bestQ.businessAndLife,
      theaterAngle: bestQ.theaterAngle,
      cultureAngle: bestQ.cultureAngle,
      fromOptionOverride: false,
    };
  }

  if (bestOpt) {
    return {
      title: bestOpt.title,
      whatIsIt: bestOpt.whatIsIt,
      simpleExplanation: bestOpt.simpleExplanation,
      businessAndLife: bestOpt.businessAndLife,
      theaterAngle: bestOpt.theaterAngle,
      cultureAngle: bestOpt.cultureAngle,
      fromOptionOverride: true,
    };
  }

  const fallback = FALLBACK_BY_TOPIC[question.topicId];
  return {
    title: `${fallback.title} · ${question.topicName}`,
    whatIsIt: `${fallback.whatIsIt} В этом вопросе речь идёт о теме «${question.topicName}».`,
    simpleExplanation: fallback.simpleExplanation,
    businessAndLife: fallback.businessAndLife,
    theaterAngle: fallback.theaterAngle,
    cultureAngle: fallback.cultureAngle,
    fromOptionOverride: false,
  };
}

function buildLevelNuance(level: number): string {
  if (level <= 2) {
    return ' Это базовый фундамент, с которого легко начать знакомство с темой даже без опыта.';
  }
  if (level <= 5) {
    return ' На практике аналитик встречает это регулярно в рабочих задачах.';
  }
  if (level <= 8) {
    return ' На уровне Middle понимание этой детали ускоряет расчёты и помогает избегать дорогих ошибок.';
  }
  if (level === 13) {
    return ' Этот вопрос часто задают на реальных собеседованиях Intern / Junior DS-ML.';
  }
  return ' На уровне Senior/Principal это ключевой рычаг архитектуры, надёжности и экономии ресурсов.';
}

export function getAnswerInsight(
  question: Question,
  optionIndex: number,
  options: { revealVerdict: boolean }
): AnswerInsight {
  const realm = REALM_MAP[question.realmId];
  const profile = REALM_PROFILES[question.realmId];
  const optionText = question.options[optionIndex] ?? '';
  const isCorrectOption = optionIndex === question.correctIndex;
  const concept = findBestConcept(question, optionText);

  let verdictStatus: 'correct' | 'wrong' | 'hidden' = 'hidden';
  let verdictExplanation =
    'Вы просматриваете справочную карточку до ответа на вопрос — правильный вариант пока скрыт, чтобы не мешать проверке знаний.';

  if (options.revealVerdict) {
    if (isCorrectOption) {
      verdictStatus = 'correct';
      verdictExplanation = `Это верный ответ. ${question.explanation}`;
    } else {
      verdictStatus = 'wrong';
      verdictExplanation = `Этот вариант не подходит под условие данного вопроса. Правильный ответ здесь — «${question.options[question.correctIndex]}». ${question.explanation}`;
    }
  }

  const levelNote = buildLevelNuance(question.level);
  const optionTieIn = concept.fromOptionOverride
    ? ` Этот разбор относится именно к понятию из выбранного варианта «${optionText}».`
    : options.revealVerdict
      ? isCorrectOption
        ? ` В данном вопросе правильная формулировка звучит так: «${optionText}».`
        : ` Вариант «${optionText}» не отвечает условию вопроса, поэтому сверьтесь с разбором выше.`
      : '';

  return {
    optionLetter: OPTION_LETTERS[optionIndex] ?? '?',
    optionText,
    conceptTitle: concept.title,
    verdictStatus,
    verdictExplanation,
    whatIsIt: `${concept.whatIsIt}${levelNote}`,
    simpleExplanation: `${concept.simpleExplanation}${optionTieIn}`,
    businessAndLife: concept.businessAndLife,
    immersiveTheater: `В землях народа «${realm.name}»: ${concept.theaterAngle} — например, ${profile.theaterScene}, где образ «${realm.symbolName}» и дух ${realm.guardian} оживают с помощью данных.`,
    culturalPromotion: `Для продвижения культуры народа «${realm.name}»: ${concept.cultureAngle}. Это помогает бережно сохранять и ярко показывать наследие ${profile.archiveArtifact}, ${profile.craftOrSound} и маршруты ${profile.festivalOrSite} широкой аудитории.`,
    realmName: realm.name,
    realmSymbol: realm.symbolName,
    realmGuardian: realm.guardian,
    realmAccent: realm.accentHex,
  };
}
