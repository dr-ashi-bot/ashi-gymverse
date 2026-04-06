"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TOPICS, SUBJECTS } from "@/lib/constants";

interface MasteryData {
  topic: string;
  mastery_score: number;
}

export default function SkillTreePage() {
  const [masteryMap, setMasteryMap] = useState<Record<string, number>>({});
  const [selectedGrade, setSelectedGrade] = useState<number>(5);

  useEffect(() => {
    fetch(`/api/points?user_id=demo-user&include_mastery=true`)
      .then((r) => r.json())
      .then((data) => {
        if (data.mastery && Array.isArray(data.mastery)) {
          const map: Record<string, number> = {};
          data.mastery.forEach((m: MasteryData) => {
            map[m.topic] = m.mastery_score;
          });
          setMasteryMap(map);
        }
      })
      .catch(() => {});
  }, []);

  const filteredTopics = TOPICS.filter((t) => t.grade === selectedGrade);
  const subjects = SUBJECTS;

  function getMasteryLevel(score: number): { label: string; color: string; emoji: string } {
    if (score >= 0.9) return { label: "Mastered", color: "text-duo-green", emoji: "🏆" };
    if (score >= 0.7) return { label: "Proficient", color: "text-duo-blue", emoji: "⭐" };
    if (score >= 0.4) return { label: "Developing", color: "text-duo-orange", emoji: "📈" };
    if (score > 0) return { label: "Started", color: "text-duo-gray", emoji: "🌱" };
    return { label: "Not started", color: "text-duo-gray-light", emoji: "🔒" };
  }

  function getMasteryBarColor(score: number): string {
    if (score >= 0.9) return "bg-duo-green";
    if (score >= 0.7) return "bg-duo-blue";
    if (score >= 0.4) return "bg-duo-orange";
    return "bg-duo-gray/30";
  }

  const subjectColors: Record<string, string> = {
    math: "from-blue-400 to-blue-600",
    language_arts: "from-green-400 to-green-600",
    social_studies: "from-orange-400 to-orange-600",
    science: "from-purple-400 to-purple-600",
  };

  const subjectBorderColors: Record<string, string> = {
    math: "border-duo-blue/20",
    language_arts: "border-duo-green/20",
    social_studies: "border-duo-orange/20",
    science: "border-purple-300/30",
  };

  return (
    <main className="min-h-screen bg-duo-gray-bg">
      <header className="sticky top-0 z-40 border-b-2 border-duo-green/20 bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <h1 className="text-xl font-extrabold text-duo-gray">🗺️ Skill Tree</h1>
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

      <div className="mx-auto max-w-3xl px-4 py-6">
        {/* Grade selector */}
        <div className="mb-6 flex justify-center gap-3">
          {[4, 5, 6].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGrade(g)}
              className={`rounded-2xl border-2 px-6 py-3 font-bold transition-all ${
                selectedGrade === g
                  ? "border-duo-blue bg-duo-blue text-white shadow-lg"
                  : "border-duo-gray/20 bg-white text-duo-gray hover:border-duo-blue/50"
              }`}
            >
              Grade {g}
            </button>
          ))}
        </div>

        {/* Subjects */}
        {subjects.map((subject) => {
          const topicsForSubject = filteredTopics.filter((t) => t.subject === subject.id);
          if (topicsForSubject.length === 0) return null;

          const totalMastery = topicsForSubject.reduce(
            (sum, t) => sum + (masteryMap[t.id] ?? 0),
            0
          );
          const avgMastery = topicsForSubject.length > 0
            ? totalMastery / topicsForSubject.length
            : 0;

          return (
            <section key={subject.id} className="mb-6">
              <div className={`rounded-3xl border-2 ${subjectBorderColors[subject.id]} bg-white p-5 shadow-lg`}>
                {/* Subject header */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${subjectColors[subject.id]} text-2xl shadow-md`}
                  >
                    {subject.emoji}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-lg font-extrabold text-duo-gray">{subject.label}</h2>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-duo-gray/10">
                        <div
                          className={`h-full rounded-full ${getMasteryBarColor(avgMastery)} transition-all duration-700`}
                          style={{ width: `${Math.round(avgMastery * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-duo-gray-light">
                        {Math.round(avgMastery * 100)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Topics as skill nodes */}
                <div className="space-y-3">
                  {topicsForSubject.map((topic, idx) => {
                    const mastery = masteryMap[topic.id] ?? 0;
                    const level = getMasteryLevel(mastery);
                    const topicName = topic.label.replace(
                      /^(Math|Language Arts|Social Studies|Science) Grade \d — /,
                      ""
                    );

                    return (
                      <div key={topic.id} className="relative">
                        {/* Connection line */}
                        {idx > 0 && (
                          <div className="absolute -top-3 left-6 h-3 w-0.5 bg-duo-gray/15" />
                        )}
                        <div
                          className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition-all ${
                            mastery >= 0.9
                              ? "border-duo-green/30 bg-duo-green/5"
                              : mastery >= 0.4
                                ? "border-duo-blue/20 bg-duo-blue/5"
                                : "border-duo-gray/10 bg-duo-gray-bg"
                          }`}
                        >
                          <div
                            className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${
                              mastery >= 0.9
                                ? "bg-duo-green/20"
                                : mastery >= 0.4
                                  ? "bg-duo-blue/10"
                                  : "bg-duo-gray/10"
                            }`}
                          >
                            {level.emoji}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold text-duo-gray">{topicName}</p>
                            <div className="mt-1 flex items-center gap-2">
                              <div className="h-2 flex-1 overflow-hidden rounded-full bg-duo-gray/10">
                                <div
                                  className={`h-full rounded-full ${getMasteryBarColor(mastery)} transition-all duration-700`}
                                  style={{ width: `${Math.round(mastery * 100)}%` }}
                                />
                              </div>
                              <span className={`text-xs font-bold ${level.color}`}>
                                {Math.round(mastery * 100)}%
                              </span>
                            </div>
                            <p className={`mt-0.5 text-[10px] font-bold ${level.color}`}>
                              {level.label}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}

        {/* Overall stats */}
        <section className="rounded-3xl border-2 border-duo-gray/10 bg-white p-5 shadow-lg text-center">
          <h3 className="text-lg font-extrabold text-duo-gray mb-2">Overall Mastery</h3>
          {(() => {
            const allTopics = filteredTopics;
            const totalScore = allTopics.reduce((sum, t) => sum + (masteryMap[t.id] ?? 0), 0);
            const avg = allTopics.length > 0 ? totalScore / allTopics.length : 0;
            const mastered = allTopics.filter((t) => (masteryMap[t.id] ?? 0) >= 0.9).length;
            return (
              <>
                <div className="mx-auto h-3 max-w-xs overflow-hidden rounded-full bg-duo-gray/10 mb-2">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-duo-green to-emerald-400 transition-all duration-700"
                    style={{ width: `${Math.round(avg * 100)}%` }}
                  />
                </div>
                <p className="text-2xl font-extrabold text-duo-green">{Math.round(avg * 100)}%</p>
                <p className="text-xs text-duo-gray-light">
                  {mastered}/{allTopics.length} topics mastered for Grade {selectedGrade}
                </p>
              </>
            );
          })()}
        </section>
      </div>
    </main>
  );
}
