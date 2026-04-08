"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ACHIEVEMENTS,
  getUnlockedAchievements,
  getPlayerStats,
  type Achievement,
  type AchievementState,
  type PlayerStats,
} from "@/lib/achievements";
import { getLevelForXP } from "@/lib/levels";
import { getStoredPoints } from "@/lib/points-storage";
import LevelBadge from "@/components/LevelBadge";

export default function AchievementsPage() {
  const [unlocked, setUnlocked] = useState<Record<string, AchievementState>>({});
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [xp, setXP] = useState(0);

  useEffect(() => {
    setUnlocked(getUnlockedAchievements());
    setStats(getPlayerStats());
    setXP(getStoredPoints());
  }, []);

  const unlockedCount = Object.keys(unlocked).length;
  const totalCount = ACHIEVEMENTS.length;
  const level = getLevelForXP(xp);

  const categories: { id: Achievement["category"]; label: string; emoji: string }[] = [
    { id: "learning", label: "Learning Milestones", emoji: "📚" },
    { id: "streak", label: "Streak Awards", emoji: "🔥" },
    { id: "mastery", label: "Mastery & Skill", emoji: "💎" },
    { id: "collection", label: "Subject Exploration", emoji: "🌈" },
    { id: "special", label: "Special Achievements", emoji: "⭐" },
  ];

  return (
    <main className="min-h-screen bg-duo-gray-bg">
      <header className="sticky top-0 z-40 border-b-2 border-duo-green/20 bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <h1 className="text-xl font-extrabold text-duo-gray">🏆 Achievements</h1>
          <div className="flex gap-2">
            <Link
              href="/"
              className="rounded-2xl bg-duo-green px-4 py-2 text-sm font-bold text-white hover:bg-duo-green-hover"
            >
              Practice
            </Link>
            <Link
              href="/dashboard"
              className="rounded-2xl bg-duo-gray-bg px-4 py-2 text-sm font-bold text-duo-gray hover:bg-duo-gray/10"
            >
              Profile
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-6">
        {/* Summary */}
        <section className="mb-6 rounded-3xl border-2 border-duo-gray/10 bg-white p-6 shadow-lg text-center">
          <LevelBadge xp={xp} />
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-duo-green/10 p-3">
              <p className="text-2xl font-extrabold text-duo-green">{unlockedCount}</p>
              <p className="text-xs font-bold text-duo-gray-light">Unlocked</p>
            </div>
            <div className="rounded-2xl bg-duo-blue/10 p-3">
              <p className="text-2xl font-extrabold text-duo-blue">{totalCount - unlockedCount}</p>
              <p className="text-xs font-bold text-duo-gray-light">Remaining</p>
            </div>
            <div className="rounded-2xl bg-duo-orange/10 p-3">
              <p className="text-2xl font-extrabold text-duo-orange">
                {Math.round((unlockedCount / totalCount) * 100)}%
              </p>
              <p className="text-xs font-bold text-duo-gray-light">Complete</p>
            </div>
          </div>
        </section>

        {/* Stats */}
        {stats && (
          <section className="mb-6 rounded-3xl border-2 border-duo-gray/10 bg-white p-5 shadow-lg">
            <h3 className="mb-3 text-lg font-extrabold text-duo-gray">📊 Your Stats</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                { label: "Total Correct", value: stats.totalCorrect, emoji: "✅" },
                { label: "Questions Tried", value: stats.totalQuestions, emoji: "❓" },
                { label: "Best Streak Row", value: stats.maxCorrectInARow, emoji: "🔥" },
                { label: "Hard Correct", value: stats.hardCorrect, emoji: "💪" },
                { label: "Topics Tried", value: stats.topicsAttempted.length, emoji: "🗺️" },
                { label: "Level", value: `${level.level} ${level.emoji}`, emoji: "" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-duo-gray-bg p-2.5 text-center">
                  <p className="text-lg font-extrabold text-duo-gray">
                    {s.emoji} {s.value}
                  </p>
                  <p className="text-[10px] font-bold text-duo-gray-light">{s.label}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Achievement categories */}
        {categories.map((cat) => {
          const achievements = ACHIEVEMENTS.filter((a) => a.category === cat.id);
          return (
            <section key={cat.id} className="mb-6 rounded-3xl border-2 border-duo-gray/10 bg-white p-5 shadow-lg">
              <h3 className="mb-3 text-base font-extrabold text-duo-gray">
                {cat.emoji} {cat.label}
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {achievements.map((a) => {
                  const isUnlocked = !!unlocked[a.id];
                  return (
                    <div
                      key={a.id}
                      className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition-all ${
                        isUnlocked
                          ? "border-duo-green/30 bg-duo-green/5"
                          : "border-duo-gray/10 bg-duo-gray-bg opacity-60"
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${
                          isUnlocked ? "bg-duo-green/20" : "bg-duo-gray/10"
                        }`}
                      >
                        {isUnlocked ? a.emoji : "🔒"}
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${isUnlocked ? "text-duo-green" : "text-duo-gray"}`}>
                          {a.name}
                        </p>
                        <p className="text-[10px] text-duo-gray-light">{a.description}</p>
                        {isUnlocked && unlocked[a.id] && (
                          <p className="text-[9px] text-duo-green">
                            Earned {new Date(unlocked[a.id].unlockedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
