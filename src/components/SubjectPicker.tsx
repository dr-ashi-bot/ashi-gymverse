"use client";

import { SUBJECTS, TOPICS } from "@/lib/constants";

interface SubjectPickerProps {
  selectedSubject: string | null;
  selectedGrade: number | null;
  selectedTopic: string | null;
  onSubjectChange: (subject: string | null) => void;
  onGradeChange: (grade: number | null) => void;
  onTopicChange: (topicId: string | null) => void;
}

const subjectColors: Record<string, string> = {
  math: "border-duo-blue bg-duo-blue/10 text-duo-blue",
  language_arts: "border-duo-green bg-duo-green/10 text-duo-green",
  social_studies: "border-duo-orange bg-duo-orange/10 text-duo-orange",
  science: "border-purple-500 bg-purple-50 text-purple-600",
};

const subjectActiveColors: Record<string, string> = {
  math: "border-duo-blue bg-duo-blue text-white",
  language_arts: "border-duo-green bg-duo-green text-white",
  social_studies: "border-duo-orange bg-duo-orange text-white",
  science: "border-purple-500 bg-purple-500 text-white",
};

export default function SubjectPicker({
  selectedSubject,
  selectedGrade,
  selectedTopic,
  onSubjectChange,
  onGradeChange,
  onTopicChange,
}: SubjectPickerProps) {
  const filteredTopics = TOPICS.filter(
    (t) =>
      (!selectedSubject || t.subject === selectedSubject) &&
      (!selectedGrade || t.grade === selectedGrade)
  );

  return (
    <div className="rounded-3xl border-2 border-duo-gray/10 bg-white p-4 shadow-lg">
      <h3 className="mb-3 text-sm font-extrabold text-duo-gray">Choose what to practice</h3>

      {/* Subject buttons */}
      <div className="flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          onClick={() => { onSubjectChange(null); onTopicChange(null); }}
          className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
            !selectedSubject
              ? "border-duo-gray bg-duo-gray text-white"
              : "border-duo-gray/20 bg-white text-duo-gray hover:bg-duo-gray-bg"
          }`}
        >
          All Subjects
        </button>
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              onSubjectChange(selectedSubject === s.id ? null : s.id);
              onTopicChange(null);
            }}
            className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
              selectedSubject === s.id
                ? subjectActiveColors[s.id]
                : subjectColors[s.id]
            }`}
          >
            {s.emoji} {s.label}
          </button>
        ))}
      </div>

      {/* Grade buttons */}
      <div className="flex gap-2 mb-3">
        {[4, 5, 6].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              onGradeChange(selectedGrade === g ? null : g);
              onTopicChange(null);
            }}
            className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
              selectedGrade === g
                ? "border-duo-blue bg-duo-blue text-white"
                : "border-duo-gray/20 bg-white text-duo-gray hover:bg-duo-gray-bg"
            }`}
          >
            Grade {g}
          </button>
        ))}
      </div>

      {/* Topic list */}
      <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
        {filteredTopics.map((t) => {
          const isActive = selectedTopic === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTopicChange(isActive ? null : t.id)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all ${
                isActive
                  ? "border-duo-green bg-duo-green text-white"
                  : "border-duo-gray/15 bg-duo-gray-bg text-duo-gray hover:border-duo-green/50"
              }`}
            >
              {t.label.replace(/^(Math|Language Arts|Social Studies|Science) Grade \d — /, "")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
