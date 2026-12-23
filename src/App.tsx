import { useCallback, useEffect, useRef, useState } from 'react';
import { AtlasView } from './components/AtlasView';
import { CodexView } from './components/CodexView';
import { GamePlayView } from './components/GamePlayView';
import { InterviewView } from './components/InterviewView';
import { MiniCoursesView } from './components/MiniCoursesView';
import { MissionReportView } from './components/MissionReportView';
import { MissionRunnerView } from './components/MissionRunnerView';
import { MissionsMapView } from './components/MissionsMapView';
import { RecordsView } from './components/RecordsView';
import { SpaceBackdrop } from './components/SpaceBackdrop';
import { SummaryView } from './components/SummaryView';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import { LEVEL_META_MAP, LEVELS_META } from './data/levelsMeta';
import { MISSION_MAP, MISSIONS, TOTAL_MISSION_TASKS } from './data/missions';
import { QUESTIONS, QUESTIONS_BY_LEVEL } from './data/questions';
import { REALM_MAP, REALMS, TOPIC_LABELS } from './data/realms';
import {
  AnswerRecord,
  AppSection,
  GameMode,
  GameState,
  Question,
  RealmId,
  SavedProgress,
  TopicId,
} from './types/game';
import { MissionAttemptSummary, MissionId } from './types/missions';
import { playSoundFeedback } from './utils/audio';
import { clearProgress, loadProgress, saveProgress } from './utils/storage';

interface SessionConfig {
  mode: GameMode;
  level: number;
  timed: boolean;
  topicId?: TopicId;
  realmId?: RealmId;
}

function getLevelDurationSeconds(level: number): number {
  const mins = LEVEL_META_MAP[level]?.recommendedMinutes ?? 30;
  return mins * 60;
}

function buildQuestionDeck(config: SessionConfig): Question[] {
  const levelQuestions = QUESTIONS_BY_LEVEL[config.level] ?? QUESTIONS_BY_LEVEL[2];

  if (config.mode === 'level_30' || config.mode === 'full_30') {
    return [...levelQuestions];
  }

  if (config.mode === 'expedition_10') {
    return REALMS.map((realm) => {
      const candidates = levelQuestions.filter((q) => q.realmId === realm.id);
      const idx = Math.floor(Math.random() * candidates.length);
      return candidates[idx];
    });
  }

  if (config.mode === 'topic_practice' && config.topicId) {
    return levelQuestions.filter((q) => q.topicId === config.topicId);
  }

  if (config.mode === 'realm_practice' && config.realmId) {
    return levelQuestions.filter((q) => q.realmId === config.realmId);
  }

  return [...levelQuestions];
}

function getModeLabel(config: SessionConfig): string {
  if (config.mode === 'level_30' || config.mode === 'full_30') {
    return config.timed
      ? `Ур. ${config.level} · 30 вопросов (таймер)`
      : `Ур. ${config.level} · 30 вопросов`;
  }
  if (config.mode === 'expedition_10') {
    return `Ур. ${config.level} · Экспедиция (10)`;
  }
  if (config.mode === 'topic_practice' && config.topicId) {
    return `Ур. ${config.level} · ${TOPIC_LABELS[config.topicId]}`;
  }
  if (config.mode === 'realm_practice' && config.realmId) {
    return `Ур. ${config.level} · ${REALM_MAP[config.realmId].name}`;
  }
  return `Уровень ${config.level}`;
}

function parseInitialSessionFromUrl(): {
  autoStart: boolean;
  config: SessionConfig;
} {
  if (typeof window === 'undefined') {
    return { autoStart: false, config: { mode: 'level_30', level: 2, timed: true } };
  }
  const params = new URLSearchParams(window.location.search);
  const modeParam = params.get('mode') as GameMode | null;
  const levelParam = Number(params.get('level'));
  const timedParam = params.get('timed');
  const topicParam = params.get('topic') as TopicId | null;
  const realmParam = params.get('realm') as RealmId | null;
  const autostart = params.get('autostart') === '1';

  const validModes: GameMode[] = [
    'level_30',
    'full_30',
    'expedition_10',
    'topic_practice',
    'realm_practice',
  ];
  const mode: GameMode =
    modeParam && validModes.includes(modeParam) ? modeParam : 'level_30';
  const level =
    Number.isInteger(levelParam) && levelParam >= 1 && levelParam <= LEVELS_META.length
      ? levelParam
      : 2;
  const timed = timedParam !== null ? timedParam === '1' : mode === 'level_30' || mode === 'full_30';
  const topicId = topicParam && TOPIC_LABELS[topicParam] ? topicParam : undefined;
  const realmId = realmParam && REALM_MAP[realmParam] ? realmParam : undefined;

  return {
    autoStart: autostart,
    config: { mode, level, timed, topicId, realmId },
  };
}

function hasClassicQuizQueryParams(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return (
    params.get('autostart') === '1' ||
    params.has('mode') ||
    params.has('level') ||
    params.has('topic') ||
    params.has('realm')
  );
}

export default function App() {
  const initialUrl = useRef(parseInitialSessionFromUrl());
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [activeSection, setActiveSection] = useState<AppSection>(() =>
    hasClassicQuizQueryParams() ? 'play' : 'missions'
  );
  const [activeMissionId, setActiveMissionId] = useState<MissionId | null>(null);
  const [reportFocusMissionId, setReportFocusMissionId] = useState<MissionId | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number>(() => initialUrl.current.config.level);
  const [gameState, setGameState] = useState<GameState>(() =>
    initialUrl.current.autoStart ? 'PLAYING' : 'TITLE_MENU'
  );

  const [sessionConfig, setSessionConfig] = useState<SessionConfig>(
    () => initialUrl.current.config
  );
  const [deck, setDeck] = useState<Question[]>(() =>
    initialUrl.current.autoStart ? buildQuestionDeck(initialUrl.current.config) : []
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(() =>
    getLevelDurationSeconds(initialUrl.current.config.level)
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [newlyMasteredRealms, setNewlyMasteredRealms] = useState<RealmId[]>([]);

  const questionStartRef = useRef<number>(Date.now());

  const finalizeRun = useCallback(
    (
      finalQuestions: Question[],
      finalAnswers: AnswerRecord[],
      finalScore: number,
      finalMaxStreak: number,
      finalDuration: number,
      config: SessionConfig
    ) => {
      const realmsInDeck = Array.from(new Set(finalQuestions.map((q) => q.realmId))) as RealmId[];
      const masteredInRun: RealmId[] = realmsInDeck.filter((rId) => {
        const rQs = finalQuestions.filter((q) => q.realmId === rId);
        if (config.mode === 'topic_practice' && rQs.length < 2) return false;
        return rQs.every((q) => finalAnswers.find((a) => a.questionId === q.id)?.isCorrect);
      });

      const correctCount = finalAnswers.filter((a) => a.isCorrect).length;
      const skippedCount = finalAnswers.filter((a) => a.selectedIndex === null).length;
      const runAccuracy =
        finalQuestions.length > 0 ? Math.round((correctCount / finalQuestions.length) * 100) : 0;

      setProgress((prev) => {
        const updatedMastered = Array.from(new Set([...prev.masteredRealms, ...masteredInRun]));
        const newlyEarned = masteredInRun.filter((id) => !prev.masteredRealms.includes(id));
        setNewlyMasteredRealms(newlyEarned.length > 0 ? newlyEarned : masteredInRun);

        const newlySolved = finalAnswers.filter((a) => a.isCorrect).map((a) => a.questionId);
        const updatedSolved = Array.from(new Set([...prev.solvedQuestionIds, ...newlySolved]));

        const prevLevelRec = prev.levelRecords?.[config.level];
        const isFullLevelAttempt =
          config.mode === 'level_30' || config.mode === 'full_30' || config.mode === 'expedition_10';
        const updatedLevelRecords = { ...(prev.levelRecords ?? {}) };
        if (isFullLevelAttempt) {
          updatedLevelRecords[config.level] = {
            bestScore: Math.max(prevLevelRec?.bestScore ?? 0, finalScore),
            bestAccuracy: Math.max(prevLevelRec?.bestAccuracy ?? 0, runAccuracy),
            attempts: (prevLevelRec?.attempts ?? 0) + 1,
          };
        }

        const nextRun = {
          id: `${Date.now()}`,
          dateIso: new Date().toISOString(),
          mode: config.mode,
          level: config.level,
          modeLabel: getModeLabel(config),
          totalQuestions: finalQuestions.length,
          correctCount,
          skippedCount,
          score: finalScore,
          maxStreak: finalMaxStreak,
          durationSeconds: finalDuration,
          masteredRealms: masteredInRun,
        };

        const nextProgress: SavedProgress = {
          ...prev,
          bestScore: Math.max(prev.bestScore, finalScore),
          totalAnswered: prev.totalAnswered + finalAnswers.length,
          totalCorrect: prev.totalCorrect + correctCount,
          masteredRealms: updatedMastered,
          solvedQuestionIds: updatedSolved,
          recentRuns: [nextRun, ...prev.recentRuns].slice(0, 20),
          levelRecords: updatedLevelRecords,
        };
        saveProgress(nextProgress);
        return nextProgress;
      });

      playSoundFeedback('victory', progress.soundEnabled);
      setGameState('GAME_OVER');
    },
    [progress.soundEnabled]
  );

  useEffect(() => {
    if (gameState !== 'PLAYING' || activeSection !== 'play') return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (sessionConfig.timed) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [gameState, activeSection, sessionConfig.timed]);

  useEffect(() => {
    if (gameState === 'PLAYING' && sessionConfig.timed && secondsLeft === 0) {
      const answeredIds = new Set(answers.map((a) => a.questionId));
      const filledAnswers = [...answers];
      for (const q of deck) {
        if (!answeredIds.has(q.id)) {
          filledAnswers.push({
            questionId: q.id,
            selectedIndex: null,
            isCorrect: false,
            usedHint: false,
            pointsEarned: 0,
            timeSpentSeconds: 0,
          });
        }
      }
      setAnswers(filledAnswers);
      finalizeRun(deck, filledAnswers, score, maxStreak, elapsedSeconds, sessionConfig);
    }
  }, [
    gameState,
    sessionConfig,
    secondsLeft,
    answers,
    deck,
    score,
    maxStreak,
    elapsedSeconds,
    finalizeRun,
  ]);

  const startGame = (config: SessionConfig) => {
    const newDeck = buildQuestionDeck(config);
    setSelectedLevel(config.level);
    setSessionConfig(config);
    setDeck(newDeck);
    setCurrentIndex(0);
    setAnswers([]);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setSecondsLeft(getLevelDurationSeconds(config.level));
    setElapsedSeconds(0);
    setNewlyMasteredRealms([]);
    questionStartRef.current = Date.now();
    setActiveSection('play');
    setGameState('PLAYING');
    playSoundFeedback('click', progress.soundEnabled);
  };

  const handleSubmitAnswer = (selectedIndex: number | null, usedHint: boolean) => {
    const currentQ = deck[currentIndex];
    if (!currentQ) return;
    if (answers.some((a) => a.questionId === currentQ.id)) return;

    const isCorrect = selectedIndex !== null && selectedIndex === currentQ.correctIndex;
    const spent = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));

    let nextStreak = 0;
    let pointsEarned = 0;

    if (isCorrect) {
      nextStreak = streak + 1;
      // Scale base points slightly with level difficulty (100 at level 1 up to 210 at level 12)
      const basePoints = 100 + (sessionConfig.level - 1) * 10;
      const streakBonus = Math.min(nextStreak - 1, 5) * 15;
      const rawPoints = basePoints + streakBonus;
      pointsEarned = usedHint ? Math.round(rawPoints * 0.75) : rawPoints;
      playSoundFeedback('correct', progress.soundEnabled);
    } else {
      playSoundFeedback('wrong', progress.soundEnabled);
    }

    const record: AnswerRecord = {
      questionId: currentQ.id,
      selectedIndex,
      isCorrect,
      usedHint,
      pointsEarned,
      timeSpentSeconds: spent,
    };

    setAnswers((prev) => [...prev, record]);
    setScore((prev) => prev + pointsEarned);
    setStreak(nextStreak);
    setMaxStreak((prev) => Math.max(prev, nextStreak));
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < deck.length) {
      setCurrentIndex((prev) => prev + 1);
      questionStartRef.current = Date.now();
    } else {
      finalizeRun(deck, answers, score, maxStreak, elapsedSeconds, sessionConfig);
    }
  };

  const handleToggleSound = () => {
    setProgress((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      saveProgress(next);
      return next;
    });
  };

  const handleTogglePause = () => {
    setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev));
  };

  const handleExitToMenu = () => {
    setGameState('TITLE_MENU');
    setActiveSection('play');
  };

  const handleStartMission = (missionId: MissionId) => {
    setActiveMissionId(missionId);
    setReportFocusMissionId(null);
    setActiveSection('missions');
    playSoundFeedback('click', progress.soundEnabled);
  };

  const handleCompleteMission = (summary: MissionAttemptSummary) => {
    setProgress((prev) => {
      const next: SavedProgress = {
        ...prev,
        missionResults: {
          ...(prev.missionResults ?? {}),
          [summary.missionId]: summary,
        },
        missionHistory: [summary, ...(prev.missionHistory ?? [])].slice(0, 30),
      };
      saveProgress(next);
      return next;
    });
    setActiveMissionId(null);
    setReportFocusMissionId(summary.missionId);
    setActiveSection('report');
    playSoundFeedback('victory', progress.soundEnabled);
  };

  const handleTopBarPrimaryAction = () => {
    if (activeSection === 'missions' && activeMissionId) {
      setActiveMissionId(null);
    } else if (activeSection === 'play' && (gameState === 'PLAYING' || gameState === 'PAUSED')) {
      handleExitToMenu();
    } else {
      setActiveMissionId(null);
      setActiveSection('missions');
    }
  };

  const handleToggleLessonComplete = (lessonId: string, forceComplete?: boolean) => {
    setProgress((prev) => {
      const current = new Set(prev.completedLessonIds ?? []);
      if (forceComplete === true) {
        current.add(lessonId);
      } else if (forceComplete === false) {
        current.delete(lessonId);
      } else if (current.has(lessonId)) {
        current.delete(lessonId);
      } else {
        current.add(lessonId);
      }
      const next: SavedProgress = {
        ...prev,
        completedLessonIds: Array.from(current),
      };
      saveProgress(next);
      return next;
    });
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setProgress((prev) => {
      const current = new Set(prev.interviewChecklistIds ?? []);
      if (current.has(itemId)) current.delete(itemId);
      else current.add(itemId);
      const next: SavedProgress = { ...prev, interviewChecklistIds: Array.from(current) };
      saveProgress(next);
      return next;
    });
  };

  const handleTogglePlanDay = (day: number) => {
    setProgress((prev) => {
      const current = new Set(prev.interviewPlanDays ?? []);
      if (current.has(day)) current.delete(day);
      else current.add(day);
      const next: SavedProgress = { ...prev, interviewPlanDays: Array.from(current) };
      saveProgress(next);
      return next;
    });
  };

  const handleSetMockRating = (
    questionId: string,
    rating: 'confident' | 'review' | 'no_exp'
  ) => {
    setProgress((prev) => {
      const next: SavedProgress = {
        ...prev,
        mockRatings: { ...(prev.mockRatings ?? {}), [questionId]: rating },
      };
      saveProgress(next);
      return next;
    });
  };

  const handleToggleGlossaryTerm = (termId: string) => {
    setProgress((prev) => {
      const current = new Set(prev.learnedGlossaryIds ?? []);
      if (current.has(termId)) current.delete(termId);
      else current.add(termId);
      const next: SavedProgress = { ...prev, learnedGlossaryIds: Array.from(current) };
      saveProgress(next);
      return next;
    });
  };

  const handleResetProgress = () => {
    setProgress(clearProgress());
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-transparent text-[#F1F5F9] overflow-x-hidden">
      <SpaceBackdrop activeSection={activeSection} gameState={gameState} />
      <TopBar
        activeSection={activeSection}
        gameState={gameState}
        isInMission={activeSection === 'missions' && Boolean(activeMissionId)}
        onNavigate={(section) => {
          setActiveSection(section);
          setActiveMissionId(null);
        }}
        onPrimaryAction={handleTopBarPrimaryAction}
      />

      <main className="flex-1">
        {activeSection === 'missions' && !activeMissionId && (
          <MissionsMapView
            progress={progress}
            onStartMission={handleStartMission}
            onOpenReport={() => {
              setReportFocusMissionId(null);
              setActiveSection('report');
            }}
            onOpenClassicQuiz={() => {
              setGameState('TITLE_MENU');
              setActiveSection('play');
            }}
            onOpenCourses={() => setActiveSection('courses')}
            onOpenInterview={() => setActiveSection('interview')}
          />
        )}

        {activeSection === 'missions' && activeMissionId && (
          <MissionRunnerView
            key={activeMissionId}
            mission={MISSION_MAP[activeMissionId]}
            onCompleteMission={handleCompleteMission}
            onExitToMap={() => setActiveMissionId(null)}
          />
        )}

        {activeSection === 'report' && (
          <MissionReportView
            progress={progress}
            focusMissionId={reportFocusMissionId}
            onClearFocus={() => setReportFocusMissionId(null)}
            onStartMission={handleStartMission}
            onOpenMap={() => {
              setActiveMissionId(null);
              setActiveSection('missions');
            }}
            onResetProgress={handleResetProgress}
          />
        )}

        {activeSection === 'play' && gameState === 'TITLE_MENU' && (
          <TitleScreen
            progress={progress}
            selectedLevel={selectedLevel}
            onSelectLevel={setSelectedLevel}
            onStartGame={startGame}
            onOpenCourses={() => setActiveSection('courses')}
            onOpenInterview={() => setActiveSection('interview')}
          />
        )}

        {activeSection === 'play' &&
          (gameState === 'PLAYING' || gameState === 'PAUSED') &&
          deck.length > 0 && (
            <GamePlayView
              questions={deck}
              level={sessionConfig.level}
              currentIndex={currentIndex}
              answers={answers}
              score={score}
              streak={streak}
              timed={sessionConfig.timed}
              secondsLeft={secondsLeft}
              gameState={gameState}
              soundEnabled={progress.soundEnabled}
              onToggleSound={handleToggleSound}
              onTogglePause={handleTogglePause}
              onSubmitAnswer={handleSubmitAnswer}
              onNextQuestion={handleNextQuestion}
              onExitToMenu={handleExitToMenu}
            />
          )}

        {activeSection === 'play' && gameState === 'GAME_OVER' && (
          <SummaryView
            questions={deck}
            level={sessionConfig.level}
            answers={answers}
            score={score}
            maxStreak={maxStreak}
            durationSeconds={elapsedSeconds}
            newlyMasteredRealms={newlyMasteredRealms}
            onPlayAgain={() => startGame(sessionConfig)}
            onNextLevel={
              sessionConfig.level < LEVELS_META.length
                ? () =>
                    startGame({
                      mode: 'level_30',
                      level: sessionConfig.level + 1,
                      timed: sessionConfig.timed,
                    })
                : undefined
            }
            onReturnToMenu={handleExitToMenu}
          />
        )}

        {activeSection === 'courses' && (
          <MiniCoursesView
            progress={progress}
            onToggleLessonComplete={handleToggleLessonComplete}
          />
        )}

        {activeSection === 'interview' && (
          <InterviewView
            progress={progress}
            onToggleChecklistItem={handleToggleChecklistItem}
            onTogglePlanDay={handleTogglePlanDay}
            onToggleGlossaryTerm={handleToggleGlossaryTerm}
            onSetMockRating={handleSetMockRating}
            onStartInterviewQuiz={() => startGame({ mode: 'level_30', level: 13, timed: true })}
          />
        )}

        {activeSection === 'atlas' && (
          <AtlasView
            progress={progress}
            selectedLevel={selectedLevel}
            onStartRealm={(realmId) =>
              startGame({
                mode: 'realm_practice',
                level: selectedLevel,
                timed: false,
                realmId,
              })
            }
          />
        )}

        {activeSection === 'codex' && <CodexView />}

        {activeSection === 'records' && (
          <RecordsView progress={progress} onResetProgress={handleResetProgress} />
        )}
      </main>

      <footer className="border-t border-[#38BDF8]/18 bg-[#040812]/90 backdrop-blur-sm py-5 text-xs text-[#94A3B8]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>
            Сказания о Данных · {MISSIONS.length} миссий AI/ML ({TOTAL_MISSION_TASKS} задач) ·{' '}
            {LEVELS_META.length} орбит ({QUESTIONS.length} вопросов) · 13 мини-курсов
          </span>
          <span>PyTorch · ASR · RL · vLLM/SGLang · SQL/Vector DB · FastAPI · LLM · SDD/Docker</span>
        </div>
      </footer>
    </div>
  );
}
