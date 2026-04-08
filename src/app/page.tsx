"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SessionTimer from "@/components/SessionTimer";
import QuestionCard from "@/components/QuestionCard";
import type { QuestionData } from "@/components/QuestionCard";
import ConfettiTrigger from "@/components/ConfettiTrigger";
import PuppyCorner from "@/components/PuppyCorner";
import DuoHeader from "@/components/DuoHeader";
import DailyChallenges from "@/components/DailyChallenges";
import PowerUpShop from "@/components/PowerUpShop";
import SubjectPicker from "@/components/SubjectPicker";
import AchievementToast from "@/components/AchievementToast";
import LevelUpModal from "@/components/LevelUpModal";
import LevelBadge from "@/components/LevelBadge";
import { TOPICS, getPointsForDifficulty } from "@/lib/constants";
import { getStoredPoints, setStoredPoints } from "@/lib/points-storage";
import {
  saveSessionToHistory,
  addConceptToRevise,
} from "@/lib/session-storage";
import {
  getHearts,
  loseHeart,
  refillHearts,
  getStreak,
  recordPracticeDay,
  getDailyGoal,
  incrementDailyGoal,
} from "@/lib/duo-storage";
import {
  getPlayerStats,
  incrementStat,
  addToArrayStat,
  checkAndUnlockAchievements,
  type Achievement,
} from "@/lib/achievements";
import { checkLevelUp, getLevelForXP, type LevelInfo } from "@/lib/levels";
import { processCorrectAnswer } from "@/lib/quests";
import { consumeDoubleXP, isDoubleXPActive, activatePowerUp } from "@/lib/powerups";
import ReviewNotesModal from "@/components/ReviewNotesModal";

type Difficulty = "easy" | "medium" | "hard";

function getHarder(d: Difficulty): Difficulty {
  return d === "easy" ? "medium" : d === "medium" ? "hard" : "hard";
}
function getEasier(d: Difficulty): Difficulty {
  return d === "hard" ? "medium" : d === "medium" ? "easy" : "easy";
}

const DEFAULT_USER_ID = "demo-user";

export default function Home() {
  const [adaptiveDifficulty, setAdaptiveDifficulty] = useState<Difficulty>("medium");
  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [wrongAttemptCount, setWrongAttemptCount] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [points, setPoints] = useState(0);
  const [reviewNotesOpen, setReviewNotesOpen] = useState(false);
  const [hearts, setHeartsState] = useState(() => getHearts());
  const [streak, setStreakState] = useState(() => getStreak());
  const [dailyGoal, setDailyGoalState] = useState(() => getDailyGoal());

  // New state for enhanced features
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [achievementToast, setAchievementToast] = useState<Achievement | null>(null);
  const [achievementQueue, setAchievementQueue] = useState<Achievement[]>([]);
  const [levelUpInfo, setLevelUpInfo] = useState<LevelInfo | null>(null);
  const [correctInARow, setCorrectInARow] = useState(0);
  const [questRefreshKey, setQuestRefreshKey] = useState(0);
  const [usedHintThisQuestion, setUsedHintThisQuestion] = useState(false);
  const [showPowerUps, setShowPowerUps] = useState(false);
  const [bonusXPMessage, setBonusXPMessage] = useState<string | null>(null);

  const weeklySubjectsRef = useRef(new Set<string>());
  const weeklyTopicsRef = useRef(new Set<string>());
  const timeoutIdsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timeoutIdsRef.current.forEach(clearTimeout);
      timeoutIdsRef.current = [];
    };
  }, []);

  // Process achievement queue
  useEffect(() => {
    if (!achievementToast && achievementQueue.length > 0) {
      setAchievementToast(achievementQueue[0]);
      setAchievementQueue((q) => q.slice(1));
    }
  }, [achievementToast, achievementQueue]);

  const refreshDuoState = useCallback(() => {
    setHeartsState(getHearts());
    setStreakState(getStreak());
    setDailyGoalState(getDailyGoal());
  }, []);

  const fetchPoints = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/points?user_id=${encodeURIComponent(DEFAULT_USER_ID)}`
      );
      const data = await res.json();
      if (typeof data.points === "number" && data.points >= 0) {
        setPoints(data.points);
        setStoredPoints(data.points);
      }
    } catch {
      const stored = getStoredPoints();
      setPoints(stored);
    }
  }, []);

  const pickRandomTopic = useCallback((): string => {
    let filtered = [...TOPICS];
    if (selectedSubject) filtered = filtered.filter((t) => t.subject === selectedSubject);
    if (selectedGrade) filtered = filtered.filter((t) => t.grade === selectedGrade);
    if (selectedTopic) return selectedTopic;
    if (filtered.length === 0) filtered = [...TOPICS];
    return filtered[Math.floor(Math.random() * filtered.length)].id;
  }, [selectedSubject, selectedGrade, selectedTopic]);

  const fetchQuestion = useCallback(
    async (hintDifficulty?: Difficulty) => {
      const diff = hintDifficulty ?? adaptiveDifficulty;
      setLoading(true);
      setError(null);
      setSelectedOption(null);
      setHint(null);
      setIsCorrect(null);
      setWrongAttemptCount(0);
      setRevealed(false);
      setUsedHintThisQuestion(false);
      try {
        const topicId = pickRandomTopic();
        const params = new URLSearchParams({
          user_id: DEFAULT_USER_ID,
          hint_difficulty: diff,
          current_topic: topicId,
        });
        const res = await fetch(`/api/generate-question?${params.toString()}`);
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || `Request failed: ${res.status}`);
        }
        const data = (await res.json()) as QuestionData;
        setQuestion(data);

        // Track topic/subject attempted
        const topic = TOPICS.find((t) => t.id === (data.topic_id ?? topicId));
        if (topic) {
          addToArrayStat("topicsAttempted", topic.id);
          addToArrayStat("subjectsAttempted", topic.subject);
          weeklySubjectsRef.current.add(topic.subject);
          weeklyTopicsRef.current.add(topic.id);
        }
        incrementStat("totalQuestions");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load question");
      } finally {
        setLoading(false);
      }
    },
    [adaptiveDifficulty, pickRandomTopic]
  );

  useEffect(() => {
    const stored = getStoredPoints();
    setPoints(stored);
    fetchPoints();
    refreshDuoState();
  }, [fetchPoints, refreshDuoState]);

  useEffect(() => {
    fetchQuestion("medium");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerAchievementCheck = useCallback(
    (newPoints: number) => {
      const stats = getPlayerStats();
      const level = getLevelForXP(newPoints);
      const newAchievements = checkAndUnlockAchievements(
        stats,
        newPoints,
        getStreak(),
        level.level
      );
      if (newAchievements.length > 0) {
        setAchievementQueue((q) => [...q, ...newAchievements]);
      }
      const levelUp = checkLevelUp(newPoints);
      if (levelUp) {
        setLevelUpInfo(levelUp);
      }
    },
    []
  );

  const handleSelectOption = useCallback(
    async (option: string) => {
      if (!question || isChecking || revealed || hearts <= 0) return;
      setSelectedOption(option);
      setIsChecking(true);
      setHint(null);
      setError(null);
      try {
        const topicForCheck = question.topic_id ?? "math_5_operations";
        const res = await fetch("/api/check-answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: DEFAULT_USER_ID,
            current_topic: topicForCheck,
            user_answer: option,
            correct_answer: question.correct_answer,
            question: question.question,
            explanation: question.explanation,
            difficulty: question.difficulty ?? "medium",
            is_second_wrong: wrongAttemptCount === 1,
            action: "check",
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Something went wrong");
          setIsCorrect(false);
          setIsChecking(false);
          return;
        }
        if (data.correct) {
          setIsCorrect(true);
          recordPracticeDay();
          incrementDailyGoal();

          // Calculate points with double XP
          let pointsDelta = typeof data.points_delta === "number" ? data.points_delta : 0;
          const hasDoubleXP = isDoubleXPActive();
          if (hasDoubleXP) {
            pointsDelta *= 2;
            consumeDoubleXP();
            setBonusXPMessage(`2x XP! +${pointsDelta} XP`);
            const t = setTimeout(() => setBonusXPMessage(null), 2000);
            timeoutIdsRef.current.push(t);
          }

          const next =
            typeof data.total_points === "number"
              ? data.total_points + (hasDoubleXP ? pointsDelta / 2 : 0)
              : points + pointsDelta;
          setPoints(next);
          setStoredPoints(next);
          refreshDuoState();

          // Track stats
          const newRow = correctInARow + 1;
          setCorrectInARow(newRow);
          incrementStat("totalCorrect");
          const diff = question.difficulty ?? "medium";
          if (diff === "hard") incrementStat("hardCorrect");
          else if (diff === "easy") incrementStat("easyCorrect");
          else incrementStat("mediumCorrect");

          // Track subject-specific stats
          const topic = TOPICS.find((t) => t.id === topicForCheck);
          if (topic) {
            if (topic.subject === "science") incrementStat("scienceCorrect");
            else if (topic.subject === "math") incrementStat("mathCorrect");
            else if (topic.subject === "language_arts") incrementStat("laCorrect");
            else if (topic.subject === "social_studies") incrementStat("ssCorrect");
          }

          // Update max correct in a row
          const stats = getPlayerStats();
          if (newRow > stats.maxCorrectInARow) {
            const { updatePlayerStats } = await import("@/lib/achievements");
            updatePlayerStats({ correctInARow: newRow, maxCorrectInARow: newRow });
          }

          // Process quests
          const questResult = processCorrectAnswer({
            subject: topic?.subject ?? "math",
            difficulty: diff,
            topicId: topicForCheck,
            usedHint: usedHintThisQuestion,
            currentInARow: newRow,
            weeklySubjects: weeklySubjectsRef.current,
            weeklyTopics: weeklyTopicsRef.current,
          });
          if (questResult.dailyCompleted > 0 || questResult.weeklyCompleted > 0) {
            setQuestRefreshKey((k) => k + 1);
            incrementStat("dailyChallengesCompleted", questResult.dailyCompleted);
            incrementStat("questsCompleted", questResult.weeklyCompleted);
          }

          triggerAchievementCheck(next);

          const nextDiff = getHarder(adaptiveDifficulty);
          setAdaptiveDifficulty(nextDiff);
          const t1 = setTimeout(() => fetchQuestion(nextDiff), 1200);
          const t2 = setTimeout(() => fetchPoints(), 500);
          timeoutIdsRef.current.push(t1, t2);
        } else {
          loseHeart();
          refreshDuoState();
          setHint(data.hint ?? "Not quite! Try again.");
          setIsCorrect(false);
          setWrongAttemptCount((c) => c + 1);
          setCorrectInARow(0);
          incrementStat("totalWrong");
          const { updatePlayerStats } = await import("@/lib/achievements");
          updatePlayerStats({ correctInARow: 0 });

          const topicForRevise = question.topic_id ?? "math_5_operations";
          const topicLabel =
            TOPICS.find((t) => t.id === topicForRevise)?.label ?? topicForRevise;
          addConceptToRevise({
            topicId: topicForRevise,
            topicLabel,
            questionPreview:
              question.question.slice(0, 80) +
              (question.question.length > 80 ? "…" : ""),
            hint: data.hint ?? "Review this concept.",
          });
          const next =
            typeof data.total_points === "number"
              ? data.total_points
              : typeof data.points_delta === "number"
                ? Math.max(0, points + data.points_delta)
                : points;
          setPoints(next);
          setStoredPoints(next);
          const easierDiff = getEasier(adaptiveDifficulty);
          setAdaptiveDifficulty(easierDiff);
        }
      } catch {
        setError("Could not check answer. Try again.");
        setIsCorrect(false);
      } finally {
        setIsChecking(false);
      }
    },
    [
      question,
      adaptiveDifficulty,
      wrongAttemptCount,
      isChecking,
      revealed,
      points,
      hearts,
      correctInARow,
      usedHintThisQuestion,
      fetchQuestion,
      fetchPoints,
      refreshDuoState,
      triggerAchievementCheck,
    ]
  );

  const handleReveal = useCallback(async () => {
    if (!question || isChecking || revealed) return;
    const pts = getPointsForDifficulty(question.difficulty ?? "medium");
    if (points < pts) return;
    setIsChecking(true);
    setError(null);
    try {
      const topicForCheck = question.topic_id ?? "math_5_operations";
      const res = await fetch("/api/check-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: DEFAULT_USER_ID,
          current_topic: topicForCheck,
          correct_answer: question.correct_answer,
          question: question.question,
          explanation: question.explanation,
          difficulty: question.difficulty ?? "medium",
          action: "reveal",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        setIsChecking(false);
        return;
      }
      setRevealed(true);
      const next =
        typeof data.total_points === "number"
          ? data.total_points
          : typeof data.points_delta === "number"
            ? Math.max(0, points + data.points_delta)
            : points;
      setPoints(next);
      setStoredPoints(next);
      const t = setTimeout(() => {
        fetchQuestion(adaptiveDifficulty);
        fetchPoints();
      }, 3000);
      timeoutIdsRef.current.push(t);
    } catch {
      setError("Could not reveal answer. Try again.");
    } finally {
      setIsChecking(false);
    }
  }, [question, adaptiveDifficulty, points, isChecking, revealed, fetchQuestion, fetchPoints]);

  const handleStartNewSession = useCallback(() => {
    refillHearts();
    refreshDuoState();
    saveSessionToHistory(points);
    incrementStat("totalSessions");
  }, [points, refreshDuoState]);

  const handlePowerUpActivate = useCallback(
    (powerUpId: string) => {
      incrementStat("powerUpsUsed");
      if (powerUpId === "extra_hearts") {
        refillHearts();
        refreshDuoState();
      }
      triggerAchievementCheck(points);
    },
    [points, refreshDuoState, triggerAchievementCheck]
  );

  const handlePowerUpXPChange = useCallback(
    (newXP: number) => {
      setPoints(newXP);
      setStoredPoints(newXP);
    },
    []
  );

  const pointsForQuestion = question
    ? getPointsForDifficulty(question.difficulty ?? "medium")
    : 0;

  const doubleXPActive = isDoubleXPActive();

  return (
    <main className="min-h-screen bg-duo-gray-bg">
      <DuoHeader
        hearts={hearts}
        streak={streak}
        xp={points}
        dailyGoalDone={dailyGoal.done}
        dailyGoalTarget={dailyGoal.target}
      />

      <div className="border-b border-duo-gray/10 bg-white px-4 py-3">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-extrabold text-duo-gray">Practice</h2>
            {doubleXPActive && (
              <span className="rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-3 py-1 text-xs font-bold text-white animate-pulse">
                ⚡ 2x XP Active
              </span>
            )}
          </div>
          <SessionTimer onStartNewSession={handleStartNewSession} />
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4 py-4">
        {/* Subject Picker */}
        <section className="mb-4">
          <SubjectPicker
            selectedSubject={selectedSubject}
            selectedGrade={selectedGrade}
            selectedTopic={selectedTopic}
            onSubjectChange={setSelectedSubject}
            onGradeChange={setSelectedGrade}
            onTopicChange={setSelectedTopic}
          />
        </section>

        {/* Level progress compact */}
        <section className="mb-4">
          <LevelBadge xp={points} />
        </section>

        {/* Correct-in-a-row indicator */}
        {correctInARow >= 2 && (
          <div className="mb-4 text-center animate-fade-in">
            <span className="inline-block rounded-full bg-gradient-to-r from-duo-orange to-amber-400 px-4 py-1.5 text-sm font-bold text-white shadow-lg">
              🔥 {correctInARow} in a row!
            </span>
          </div>
        )}

        {/* Bonus XP message */}
        {bonusXPMessage && (
          <div className="mb-4 text-center animate-fade-in">
            <span className="inline-block rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-1.5 text-sm font-bold text-white shadow-lg">
              {bonusXPMessage}
            </span>
          </div>
        )}

        {/* Daily Challenges */}
        <section className="mb-4">
          <DailyChallenges refreshKey={questRefreshKey} />
        </section>

        {/* Puppy Corner */}
        <section className="mb-4">
          <PuppyCorner totalPoints={points} />
        </section>

        {/* Power-Up Shop toggle */}
        <section className="mb-4">
          <button
            type="button"
            onClick={() => setShowPowerUps((v) => !v)}
            className="w-full rounded-2xl border-2 border-duo-gray/10 bg-white px-4 py-3 text-center font-bold text-duo-gray shadow-lg hover:bg-duo-gray-bg transition-colors"
          >
            ⚡ {showPowerUps ? "Hide" : "Show"} Power-Up Shop
          </button>
          {showPowerUps && (
            <div className="mt-2">
              <PowerUpShop
                currentXP={points}
                onXPChange={handlePowerUpXPChange}
                onActivate={handlePowerUpActivate}
              />
            </div>
          )}
        </section>

        {/* Question card */}
        <section
          className="overflow-hidden rounded-3xl border-2 border-duo-gray/10 bg-white p-6 shadow-lg"
          aria-label="Question"
        >
          {hearts <= 0 && (
            <div className="mb-4 rounded-2xl bg-duo-red/10 p-4 text-center">
              <p className="font-bold text-duo-red">Out of hearts!</p>
              <p className="mt-1 text-sm text-duo-gray">
                Take a break, use a Heart Refill power-up, or start a new session.
              </p>
            </div>
          )}
          {loading && !question && (
            <div className="flex min-h-[280px] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-duo-green/20 border-t-duo-green" />
                <p className="mt-3 text-duo-gray">Generating question...</p>
              </div>
            </div>
          )}
          {error && !question && (
            <div
              className="rounded-2xl bg-duo-red/10 p-4 text-center text-duo-red"
              role="alert"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={() => fetchQuestion(adaptiveDifficulty)}
                className="mt-2 rounded-2xl bg-duo-red px-4 py-2 font-bold text-white hover:bg-duo-red-hover"
              >
                Try again
              </button>
            </div>
          )}
          {error && question && (
            <div
              className="mb-4 rounded-2xl bg-duo-red/10 p-3 text-center text-sm text-duo-red"
              role="alert"
            >
              {error}
            </div>
          )}
          {question && (
            <>
              {/* Topic label */}
              {question.topic_id && (
                <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-wider text-duo-gray-light">
                  {TOPICS.find((t) => t.id === question.topic_id)?.label.replace(
                    /^(Math|Language Arts|Social Studies|Science) Grade \d — /,
                    ""
                  ) ?? question.topic_id}
                </p>
              )}
              <QuestionCard
                data={question}
                selectedOption={selectedOption}
                hint={hint}
                isChecking={isChecking}
                wrongAttemptCount={wrongAttemptCount}
                pointsForQuestion={doubleXPActive ? pointsForQuestion * 2 : pointsForQuestion}
                currentPoints={points}
                revealed={revealed}
                heartsLeft={hearts}
                onSelectOption={handleSelectOption}
                onReveal={handleReveal}
                onOpenReviewNotes={() => setReviewNotesOpen(true)}
                onHintUsed={() => setUsedHintThisQuestion(true)}
              />
            </>
          )}
        </section>

        {/* Skip button */}
        {question && !isChecking && !revealed && (
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => fetchQuestion(adaptiveDifficulty)}
              className="text-sm font-bold text-duo-gray-light hover:text-duo-gray transition-colors"
            >
              Skip this question →
            </button>
          </div>
        )}
      </div>

      <ReviewNotesModal
        open={reviewNotesOpen}
        onClose={() => setReviewNotesOpen(false)}
      />
      <ConfettiTrigger isCorrect={isCorrect} />
      <AchievementToast
        achievement={achievementToast}
        onDone={() => setAchievementToast(null)}
      />
      <LevelUpModal
        levelInfo={levelUpInfo}
        onClose={() => setLevelUpInfo(null)}
      />
    </main>
  );
}
