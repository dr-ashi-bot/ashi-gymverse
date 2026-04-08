"use client";

import { useEffect, useState } from "react";
import type { Achievement } from "@/lib/achievements";

interface AchievementToastProps {
  achievement: Achievement | null;
  onDone: () => void;
}

export default function AchievementToast({ achievement, onDone }: AchievementToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!achievement) return;
    setVisible(true);
    const t1 = setTimeout(() => setVisible(false), 3500);
    const t2 = setTimeout(onDone, 4000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [achievement, onDone]);

  if (!achievement) return null;

  return (
    <div
      className={`fixed top-20 left-1/2 z-[100] -translate-x-1/2 transition-all duration-500 ${
        visible ? "translate-y-0 opacity-100 scale-100" : "-translate-y-8 opacity-0 scale-95"
      }`}
    >
      <div className="flex items-center gap-3 rounded-2xl border-2 border-duo-orange/30 bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-4 shadow-2xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-duo-orange/20 text-2xl animate-bounce-slow">
          {achievement.emoji}
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-duo-orange">
            Achievement Unlocked!
          </p>
          <p className="text-base font-extrabold text-duo-gray">{achievement.name}</p>
          <p className="text-xs text-duo-gray-light">{achievement.description}</p>
        </div>
      </div>
    </div>
  );
}
