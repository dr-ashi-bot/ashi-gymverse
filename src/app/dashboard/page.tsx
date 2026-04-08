"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStoredPoints, getMaxPointsEver } from "@/lib/points-storage";
import {
  getSessionHistory,
  getConceptsToRevise,
  removeConceptToRevise,
  type SessionRecord,
  type ConceptToRevise,
} from "@/lib/session-storage";
import { getUnlockedPuppyCount } from "@/lib/constants";
import { getPlayerStats, getUnlockedAchievements, ACHIEVEMENTS } from "@/lib/achievements";
import { getLevelForXP, getXPProgressInLevel } from "@/lib/levels";
import { getStreak } from "@/lib/duo-storage";
import LevelBadge from "@/components/LevelBadge";

export default function DashboardPage() {
  const [points, setPoints] = useState(0);
  const [maxEver, setMaxEver] = useState(0);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [concepts, setConcepts] = useState<ConceptToRevise[]>([]);

  useEffect(() => {
    setPoints(getStoredPoints());
    setMaxEver(getMaxPointsEver());
    setSessions(getSessionHistory());
    setConcepts(getConceptsToRevise());
  }, []);

  const handleDismiss = (index: number) => {
    removeConceptToRevise(index);
    setConcepts(getConceptsToRevise());
  };

  const pupsNow = getUnlockedPuppyCount(points);
  const stats = getPlayerStats();
  const level = getLevelForXP(points);
  const progress = getXPProgressInLevel(points);
  const streak = getStreak();
  const unlocked = getUnlockedAchievements();
  const unlockedCount = Object.keys(unlocked).length;
  const recentAchievements = ACHIEVEMENTS.filter((a) => unlocked[a.id])
    .sort((a, b) => {
      const aDate = unlocked[a.id]?.unlockedAt ?? "";
      const bDate = unlocked[b.id]?.unlockedAt ?? "";
      return bDate.localeCompare(aDate);
    })
    .slice(0, 5);

  return (
    <main className="min-h-screen bg-duo-gray-bg">
      <header className="sticky top-0 z-40 border-b-2 border-duo-green/20 bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <h1 className="text-xl font-extrabold text-duo-gray">Ora Lab 🤸‍♀️</h1>
          <div className="flex gap-2">
            <Link
              href="/"
              className="rounded-2xl bg-duo-green px-5 py-2.5 font-bold text-white hover:bg-duo-green-hover"
            >
              Practice
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-6">
        {/* Level & XP */}
        <section className="mb-6">
          <LevelBadge xp={points} />
        </section>

        {/* Stats grid */}
        <section className="mb-6 rounded-3xl border-2 border-duo-gray/10 bg-white p-6 shadow-lg">
          <h3 className="mb-4 text-lg font-bold text-duo-gray">📊 Stats</h3>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            <div className="rounded-2xl bg-duo-blue/10 p-3 text-center">
              <p className="text-2xl font-extrabold text-duo-blue">{points}</p>
              <p className="text-xs font-bold text-duo-gray-light">XP</p>
            </div>
            <div className="rounded-2xl bg-duo-green/10 p-3 text-center">
              <p className="text-2xl font-extrabold text-duo-green">{pupsNow}</p>
              <p className="text-xs font-bold text-duo-gray-light">Pups</p>
            </div>
            <div className="rounded-2xl bg-duo-orange/10 p-3 text-center">
              <p className="text-2xl font-extrabold text-duo-orange">{streak}</p>
              <p className="text-xs font-bold text-duo-gray-light">Day Streak</p>
            </div>
            <div className="rounded-2xl bg-purple-100 p-3 text-center">
              <p className="text-2xl font-extrabold text-purple-600">{stats.totalCorrect}</p>
              <p className="text-xs font-bold text-duo-gray-light">Correct</p>
            </div>
          </div>
          <div className="mt-3 grid gap-3 grid-cols-3">
            <div className="rounded-2xl bg-duo-gray-bg p-2.5 text-center">
              <p className="text-lg font-extrabold text-duo-gray">{stats.maxCorrectInARow}</p>
              <p className="text-[10px] font-bold text-duo-gray-light">Best Streak</p>
            </div>
            <div className="rounded-2xl bg-duo-gray-bg p-2.5 text-center">
              <p className="text-lg font-extrabold text-duo-gray">{stats.hardCorrect}</p>
              <p className="text-[10px] font-bold text-duo-gray-light">Hard Correct</p>
            </div>
            <div className="rounded-2xl bg-duo-gray-bg p-2.5 text-center">
              <p className="text-lg font-extrabold text-duo-gray">{stats.topicsAttempted.length}</p>
              <p className="text-[10px] font-bold text-duo-gray-light">Topics Tried</p>
            </div>
          </div>
        </section>

        {/* Recent Achievements */}
        <section className="mb-6 rounded-3xl border-2 border-duo-gray/10 bg-white p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-duo-gray">🏆 Achievements</h3>
            <Link href="/achievements" className="text-sm font-bold text-duo-blue">
              View All ({unlockedCount}/{ACHIEVEMENTS.length})
            </Link>
          </div>
          {recentAchievements.length === 0 ? (
            <p className="text-duo-gray-light text-sm">No achievements yet. Start practicing!</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recentAchievements.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-2 rounded-xl border border-duo-green/20 bg-duo-green/5 px-3 py-2"
                  title={a.description}
                >
                  <span className="text-lg">{a.emoji}</span>
                  <span className="text-xs font-bold text-duo-green">{a.name}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Subject breakdown */}
        <section className="mb-6 rounded-3xl border-2 border-duo-gray/10 bg-white p-5 shadow-lg">
          <h3 className="mb-3 text-lg font-bold text-duo-gray">📚 Subject Progress</h3>
          <div className="space-y-3">
            {[
              { label: "Math", emoji: "🧮", correct: stats.mathCorrect, color: "bg-duo-blue" },
              { label: "Language Arts", emoji: "📚", correct: stats.laCorrect, color: "bg-duo-green" },
              { label: "Social Studies", emoji: "🌍", correct: stats.ssCorrect, color: "bg-duo-orange" },
              { label: "Science", emoji: "🔬", correct: stats.scienceCorrect, color: "bg-purple-500" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <span className="text-xl w-8 text-center">{s.emoji}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-duo-gray">{s.label}</span>
                    <span className="text-xs font-bold text-duo-gray-light">{s.correct} correct</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-duo-gray/10">
                    <div
                      className={`h-full rounded-full ${s.color} transition-all`}
                      style={{ width: `${Math.min(100, (s.correct / 50) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 text-center">
            <Link href="/skills" className="text-sm font-bold text-duo-blue">
              View Skill Tree →
            </Link>
          </div>
        </section>

        {/* Previous sessions */}
        <section className="mb-6 rounded-3xl border-2 border-duo-gray/10 bg-white p-6 shadow-lg">
          <h3 className="mb-4 text-lg font-bold text-duo-gray">📅 Previous sessions</h3>
          {sessions.length === 0 ? (
            <p className="text-duo-gray-light">
              Tap &quot;Start new session&quot; after a break to see history here.
            </p>
          ) : (
            <ul className="space-y-2">
              {sessions.slice(0, 10).map((s, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between rounded-2xl bg-duo-gray-bg px-4 py-2.5"
                >
                  <span className="text-sm text-duo-gray">
                    {new Date(s.date).toLocaleDateString(undefined, {
                      dateStyle: "medium",
                    })}
                  </span>
                  <span className="font-bold text-duo-gray">
                    {s.points} XP · {s.pups} pups
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Concepts to revise */}
        <section className="rounded-3xl border-2 border-duo-gray/10 bg-white p-6 shadow-lg">
          <h3 className="mb-4 text-lg font-bold text-duo-gray">💡 Key concepts to revise</h3>
          <p className="mb-4 text-sm text-duo-gray-light">
            From questions you got wrong. Review and try again.
          </p>
          {concepts.length === 0 ? (
            <p className="text-duo-gray-light">No concepts to revise yet. Keep practicing!</p>
          ) : (
            <ul className="space-y-3">
              {concepts.slice(0, 10).map((c, i) => (
                <li
                  key={i}
                  className="rounded-2xl border-2 border-duo-gray/10 bg-duo-gray-bg p-4"
                >
                  <p className="text-xs font-bold text-duo-gray-light">{c.topicLabel}</p>
                  <p className="mt-1 text-sm font-bold text-duo-gray">
                    {c.questionPreview}
                  </p>
                  <p className="mt-2 text-sm text-duo-gray">💡 {c.hint}</p>
                  <button
                    type="button"
                    onClick={() => handleDismiss(i)}
                    className="mt-2 text-xs font-bold text-duo-blue underline hover:no-underline"
                  >
                    Dismiss
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-8 pb-8 text-center">
          <Link
            href="/admin"
            className="text-xs font-bold text-duo-gray-light underline hover:text-duo-gray hover:no-underline"
          >
            Admin
          </Link>
        </footer>
      </div>
    </main>
  );
}
