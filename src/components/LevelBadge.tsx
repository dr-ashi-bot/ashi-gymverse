"use client";

import { getLevelForXP, getXPProgressInLevel } from "@/lib/levels";

interface LevelBadgeProps {
  xp: number;
  compact?: boolean;
}

export default function LevelBadge({ xp, compact = false }: LevelBadgeProps) {
  const level = getLevelForXP(xp);
  const progress = getXPProgressInLevel(xp);

  if (compact) {
    return (
      <div className="flex items-center gap-1.5" title={`Level ${level.level}: ${level.name}`}>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-duo-orange to-amber-500 text-xs font-extrabold text-white shadow-sm">
          {level.level}
        </div>
        <span className="text-xs font-bold text-duo-gray hidden sm:inline">{level.emoji}</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-duo-orange/20 bg-gradient-to-br from-amber-50 to-orange-50 p-4 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-duo-orange to-amber-500 text-3xl shadow-lg">
        {level.emoji}
      </div>
      <p className="mt-2 text-sm font-bold text-duo-gray">Level {level.level}</p>
      <p className="text-lg font-extrabold text-duo-orange">{level.name}</p>
      {level.xpForNext !== null && (
        <>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-duo-gray/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-duo-orange to-amber-400 transition-all duration-700"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-duo-gray-light">
            {progress.current} / {progress.needed} XP to next level
          </p>
        </>
      )}
      {level.xpForNext === null && (
        <p className="mt-2 text-xs font-bold text-duo-orange">MAX LEVEL!</p>
      )}
    </div>
  );
}
