"use client";

import Link from "next/link";
import LevelBadge from "./LevelBadge";

interface DuoHeaderProps {
  hearts: number;
  streak: number;
  xp: number;
  dailyGoalDone: number;
  dailyGoalTarget: number;
}

export default function DuoHeader({
  hearts,
  streak,
  xp,
  dailyGoalDone,
  dailyGoalTarget,
}: DuoHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b-2 border-duo-green/20 bg-white px-3 py-2.5 shadow-sm">
      <Link href="/" className="flex items-center gap-2">
        <span className="text-2xl" aria-hidden>🤸‍♀️</span>
        <span className="text-xl font-extrabold text-duo-gray hidden sm:inline">Ora Lab</span>
      </Link>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Level */}
        <LevelBadge xp={xp} compact />

        {/* Hearts */}
        <div
          className="flex items-center gap-0.5"
          title="Hearts"
          aria-label={`${hearts} of 5 hearts`}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`text-lg sm:text-xl transition-all ${i <= hearts ? "opacity-100 scale-100" : "opacity-25 grayscale scale-90"}`}
              aria-hidden
            >
              ❤️
            </span>
          ))}
        </div>

        {/* Streak */}
        {streak > 0 && (
          <div
            className="flex items-center gap-1 rounded-full bg-duo-orange px-2 py-1"
            aria-label={`${streak}-day streak`}
          >
            <span className="text-sm" aria-hidden>🔥</span>
            <span className="text-xs font-bold text-white">{streak}</span>
          </div>
        )}

        {/* XP */}
        <div
          className="flex items-center gap-1 rounded-full bg-duo-blue px-2 py-1"
          aria-label={`${xp} XP`}
        >
          <span className="text-xs font-bold text-white">{xp}</span>
          <span className="text-[10px] font-medium text-white/90">XP</span>
        </div>

        {/* Daily goal */}
        <div className="hidden items-center gap-1.5 sm:flex">
          <div className="h-2 w-10 overflow-hidden rounded-full bg-duo-gray/20">
            <div
              className="h-full rounded-full bg-duo-green transition-all"
              style={{
                width: `${Math.min(100, (dailyGoalDone / dailyGoalTarget) * 100)}%`,
              }}
            />
          </div>
          <span className="text-[10px] font-medium text-duo-gray">
            {dailyGoalDone}/{dailyGoalTarget}
          </span>
        </div>

        {/* Nav links */}
        <nav className="flex items-center gap-1">
          <Link
            href="/skills"
            className="rounded-full bg-duo-gray-bg px-2 py-1 text-xs font-bold text-duo-gray hover:bg-duo-gray/10"
            title="Skill Tree"
          >
            🗺️
          </Link>
          <Link
            href="/achievements"
            className="rounded-full bg-duo-gray-bg px-2 py-1 text-xs font-bold text-duo-gray hover:bg-duo-gray/10"
            title="Achievements"
          >
            🏆
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full bg-duo-gray-bg px-2 py-1 text-xs font-bold text-duo-gray hover:bg-duo-gray/10"
            title="Profile"
          >
            👤
          </Link>
        </nav>
      </div>
    </header>
  );
}
