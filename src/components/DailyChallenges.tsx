"use client";

import { getDailyChallenges, getWeeklyQuests, type DailyChallenge, type WeeklyQuest } from "@/lib/quests";
import { useEffect, useState } from "react";

interface DailyChallengesProps {
  refreshKey?: number;
}

export default function DailyChallenges({ refreshKey }: DailyChallengesProps) {
  const [challenges, setChallenges] = useState<DailyChallenge[]>([]);
  const [quests, setQuests] = useState<WeeklyQuest[]>([]);
  const [showWeekly, setShowWeekly] = useState(false);

  useEffect(() => {
    setChallenges(getDailyChallenges());
    setQuests(getWeeklyQuests());
  }, [refreshKey]);

  const completedDaily = challenges.filter((c) => c.completed).length;
  const completedWeekly = quests.filter((q) => q.completed).length;

  return (
    <section className="rounded-3xl border-2 border-duo-gray/10 bg-white p-5 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-extrabold text-duo-gray">
          {showWeekly ? "🗡️ Weekly Quests" : "📅 Daily Challenges"}
        </h3>
        <button
          type="button"
          onClick={() => setShowWeekly((v) => !v)}
          className="rounded-full bg-duo-gray-bg px-3 py-1 text-xs font-bold text-duo-gray hover:bg-duo-gray/10"
        >
          {showWeekly ? "Show Daily" : "Show Weekly"}
        </button>
      </div>

      {!showWeekly && (
        <>
          <p className="mb-3 text-xs text-duo-gray-light">
            {completedDaily}/{challenges.length} completed today
          </p>
          <div className="space-y-2.5">
            {challenges.map((c) => (
              <div
                key={c.id}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition-all ${
                  c.completed
                    ? "border-duo-green/30 bg-duo-green/5"
                    : "border-duo-gray/10 bg-duo-gray-bg"
                }`}
              >
                <span className="text-xl">{c.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold ${c.completed ? "text-duo-green" : "text-duo-gray"}`}>
                    {c.title}
                  </p>
                  <p className="text-xs text-duo-gray-light">{c.description}</p>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-duo-gray/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        c.completed ? "bg-duo-green" : "bg-duo-blue"
                      }`}
                      style={{ width: `${Math.min(100, (c.progress / c.target) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-[10px] text-duo-gray-light">
                    {c.progress}/{c.target} {c.completed ? "— Done!" : ""}
                  </p>
                </div>
                <span className="text-xs font-bold text-duo-orange whitespace-nowrap">+{c.xpReward} XP</span>
              </div>
            ))}
          </div>
        </>
      )}

      {showWeekly && (
        <>
          <p className="mb-3 text-xs text-duo-gray-light">
            {completedWeekly}/{quests.length} completed this week
          </p>
          <div className="space-y-2.5">
            {quests.map((q) => (
              <div
                key={q.id}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition-all ${
                  q.completed
                    ? "border-duo-green/30 bg-duo-green/5"
                    : "border-duo-gray/10 bg-duo-gray-bg"
                }`}
              >
                <span className="text-xl">{q.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold ${q.completed ? "text-duo-green" : "text-duo-gray"}`}>
                    {q.title}
                  </p>
                  <p className="text-xs text-duo-gray-light">{q.description}</p>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-duo-gray/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        q.completed ? "bg-duo-green" : "bg-duo-orange"
                      }`}
                      style={{ width: `${Math.min(100, (q.progress / q.target) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-[10px] text-duo-gray-light">
                    {q.progress}/{q.target} {q.completed ? "— Done!" : ""}
                  </p>
                </div>
                <span className="text-xs font-bold text-duo-orange whitespace-nowrap">+{q.xpReward} XP</span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
