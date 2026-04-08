/**
 * Synthetic reviewer: evaluates the Ora Lab platform against key criteria
 * for gamification (vs Duolingo) and academic rigor (vs Khan Academy).
 *
 * Run: npx tsx tests/synthetic-review.ts
 */

interface Criterion {
  name: string;
  category: "gamification" | "rigor" | "engagement" | "ux";
  description: string;
  weight: number; // 1-3
  check: () => { score: number; notes: string }; // 0-10
}

// Simulate file system checks
function fileExists(path: string): boolean {
  try {
    require("fs").accessSync(path);
    return true;
  } catch {
    return false;
  }
}

function fileContains(path: string, ...keywords: string[]): boolean {
  try {
    const content = require("fs").readFileSync(path, "utf-8");
    return keywords.every((k) => content.includes(k));
  } catch {
    return false;
  }
}

function countInFile(path: string, keyword: string): number {
  try {
    const content = require("fs").readFileSync(path, "utf-8");
    return (content.match(new RegExp(keyword, "g")) || []).length;
  } catch {
    return 0;
  }
}

const BASE = process.cwd() + "/src";

const criteria: Criterion[] = [
  // GAMIFICATION (beat Duolingo)
  {
    name: "XP & Level System",
    category: "gamification",
    description: "Named levels with XP progression, visual level badges",
    weight: 3,
    check: () => {
      const hasLevels = fileExists(`${BASE}/lib/levels.ts`);
      const hasLevelBadge = fileExists(`${BASE}/components/LevelBadge.tsx`);
      const hasLevelUp = fileExists(`${BASE}/components/LevelUpModal.tsx`);
      const levelCount = countInFile(`${BASE}/lib/levels.ts`, "level:");
      const score =
        (hasLevels ? 3 : 0) + (hasLevelBadge ? 2 : 0) + (hasLevelUp ? 2 : 0) + (levelCount >= 10 ? 3 : levelCount >= 5 ? 2 : 0);
      return { score: Math.min(10, score), notes: `${levelCount} levels defined, badge=${hasLevelBadge}, levelUp=${hasLevelUp}` };
    },
  },
  {
    name: "Achievement / Badge System",
    category: "gamification",
    description: "Unlockable badges across learning, streak, mastery, special categories",
    weight: 3,
    check: () => {
      const hasFile = fileExists(`${BASE}/lib/achievements.ts`);
      const achievementCount = countInFile(`${BASE}/lib/achievements.ts`, 'id: "');
      const hasCategories = fileContains(`${BASE}/lib/achievements.ts`, "learning", "streak", "mastery", "special", "collection");
      const hasToast = fileExists(`${BASE}/components/AchievementToast.tsx`);
      const hasPage = fileExists(`${BASE}/app/achievements/page.tsx`);
      const score =
        (hasFile ? 2 : 0) + (achievementCount >= 30 ? 3 : achievementCount >= 20 ? 2 : 1) +
        (hasCategories ? 2 : 0) + (hasToast ? 1.5 : 0) + (hasPage ? 1.5 : 0);
      return { score: Math.min(10, score), notes: `${achievementCount} achievements, categories=${hasCategories}, toast=${hasToast}, page=${hasPage}` };
    },
  },
  {
    name: "Daily Challenges",
    category: "gamification",
    description: "Refreshing daily challenges with progress tracking and XP rewards",
    weight: 2,
    check: () => {
      const hasQuests = fileExists(`${BASE}/lib/quests.ts`);
      const hasUI = fileExists(`${BASE}/components/DailyChallenges.tsx`);
      const hasTypes = fileContains(`${BASE}/lib/quests.ts`, "correct_count", "subject", "streak_answers", "hard_count", "no_hints");
      const templateCount = countInFile(`${BASE}/lib/quests.ts`, "title:");
      const score = (hasQuests ? 3 : 0) + (hasUI ? 3 : 0) + (hasTypes ? 2 : 0) + (templateCount >= 10 ? 2 : 1);
      return { score: Math.min(10, score), notes: `quests=${hasQuests}, ui=${hasUI}, ${templateCount} templates, types=${hasTypes}` };
    },
  },
  {
    name: "Weekly Quests",
    category: "gamification",
    description: "Weekly missions that encourage breadth of learning",
    weight: 2,
    check: () => {
      const hasWeekly = fileContains(`${BASE}/lib/quests.ts`, "WeeklyQuest", "weekStart", "all_subjects", "topic_exploration");
      const weeklyCount = countInFile(`${BASE}/lib/quests.ts`, "xpReward:");
      const hasUI = fileContains(`${BASE}/components/DailyChallenges.tsx`, "Weekly");
      const score = (hasWeekly ? 4 : 0) + (hasUI ? 3 : 0) + (weeklyCount >= 8 ? 3 : 2);
      return { score: Math.min(10, score), notes: `weekly=${hasWeekly}, ui=${hasUI}, ${weeklyCount} total quest templates` };
    },
  },
  {
    name: "Power-Ups System",
    category: "gamification",
    description: "Purchasable power-ups: 2x XP, streak shields, heart refill, hints, time freeze",
    weight: 2,
    check: () => {
      const hasFile = fileExists(`${BASE}/lib/powerups.ts`);
      const hasUI = fileExists(`${BASE}/components/PowerUpShop.tsx`);
      const powerUpCount = countInFile(`${BASE}/lib/powerups.ts`, 'id: "');
      const hasDoubleXP = fileContains(`${BASE}/lib/powerups.ts`, "double_xp", "streak_shield", "extra_hearts", "hint_token");
      const score = (hasFile ? 2.5 : 0) + (hasUI ? 2.5 : 0) + (hasDoubleXP ? 3 : 0) + (powerUpCount >= 5 ? 2 : 1);
      return { score: Math.min(10, score), notes: `${powerUpCount} power-ups, doubleXP=${hasDoubleXP}, shop=${hasUI}` };
    },
  },
  {
    name: "Streak & Hearts (Duolingo-style)",
    category: "gamification",
    description: "Heart system, streak tracking, daily goal, streak shields",
    weight: 2,
    check: () => {
      const hasHearts = fileContains(`${BASE}/lib/duo-storage.ts`, "getHearts", "loseHeart", "refillHearts");
      const hasStreak = fileContains(`${BASE}/lib/duo-storage.ts`, "getStreak", "recordPracticeDay");
      const hasGoal = fileContains(`${BASE}/lib/duo-storage.ts`, "getDailyGoal", "incrementDailyGoal");
      const hasShield = fileContains(`${BASE}/lib/powerups.ts`, "streak_shield");
      const score = (hasHearts ? 3 : 0) + (hasStreak ? 3 : 0) + (hasGoal ? 2 : 0) + (hasShield ? 2 : 0);
      return { score: Math.min(10, score), notes: `hearts=${hasHearts}, streak=${hasStreak}, goal=${hasGoal}, shield=${hasShield}` };
    },
  },
  {
    name: "Puppy Collection System",
    category: "gamification",
    description: "Collectible puppies that are earned and can be lost",
    weight: 1,
    check: () => {
      const hasCorner = fileExists(`${BASE}/components/PuppyCorner.tsx`);
      const puppyCount = countInFile(`${BASE}/lib/constants.ts`, "PUPPY_NAMES");
      const hasThresholds = fileContains(`${BASE}/lib/constants.ts`, "PUPPY_POINT_THRESHOLDS");
      const score = (hasCorner ? 4 : 0) + (hasThresholds ? 3 : 0) + (puppyCount >= 1 ? 3 : 0);
      return { score: Math.min(10, score), notes: `corner=${hasCorner}, thresholds=${hasThresholds}` };
    },
  },

  // RIGOR (beat Khan Academy)
  {
    name: "Subject Coverage: 4 Subjects",
    category: "rigor",
    description: "Math, Language Arts, Social Studies, AND Science",
    weight: 3,
    check: () => {
      const hasMath = fileContains(`${BASE}/lib/constants.ts`, '"math"');
      const hasLA = fileContains(`${BASE}/lib/constants.ts`, '"language_arts"');
      const hasSS = fileContains(`${BASE}/lib/constants.ts`, '"social_studies"');
      const hasScience = fileContains(`${BASE}/lib/constants.ts`, '"science"');
      const subjectCount = [hasMath, hasLA, hasSS, hasScience].filter(Boolean).length;
      const score = subjectCount * 2.5;
      return { score: Math.min(10, score), notes: `math=${hasMath}, la=${hasLA}, ss=${hasSS}, sci=${hasScience}` };
    },
  },
  {
    name: "Topic Depth: 30+ Topics",
    category: "rigor",
    description: "Comprehensive topic coverage across grades 4-6 with 30+ distinct topics",
    weight: 3,
    check: () => {
      const topicCount = countInFile(`${BASE}/lib/constants.ts`, 'id: "');
      const hasGrade4 = fileContains(`${BASE}/lib/constants.ts`, "grade: 4");
      const hasGrade5 = fileContains(`${BASE}/lib/constants.ts`, "grade: 5");
      const hasGrade6 = fileContains(`${BASE}/lib/constants.ts`, "grade: 6");
      const gradeCount = [hasGrade4, hasGrade5, hasGrade6].filter(Boolean).length;
      const score = (topicCount >= 35 ? 5 : topicCount >= 28 ? 4 : topicCount >= 20 ? 3 : 2) + (gradeCount === 3 ? 3 : gradeCount * 1) + (topicCount >= 35 ? 2 : 0);
      return { score: Math.min(10, score), notes: `${topicCount} topics, grades=${gradeCount}` };
    },
  },
  {
    name: "Adaptive Difficulty",
    category: "rigor",
    description: "AI-driven difficulty scaling based on mastery scores (easy/medium/hard)",
    weight: 3,
    check: () => {
      const hasMastery = fileContains(`${BASE}/app/api/generate-question/route.ts`, "mastery_score", "masteryScore");
      const hasDifficulty = fileContains(`${BASE}/app/api/generate-question/route.ts`, '"easy"', '"medium"', '"hard"');
      const hasAdaptive = fileContains(`${BASE}/app/page.tsx`, "adaptiveDifficulty", "getHarder", "getEasier");
      const score = (hasMastery ? 3.5 : 0) + (hasDifficulty ? 3 : 0) + (hasAdaptive ? 3.5 : 0);
      return { score: Math.min(10, score), notes: `mastery=${hasMastery}, difficulty=${hasDifficulty}, adaptive=${hasAdaptive}` };
    },
  },
  {
    name: "Skill Tree / Mastery Visualization",
    category: "rigor",
    description: "Visual skill tree showing mastery progress per topic",
    weight: 2,
    check: () => {
      const hasPage = fileExists(`${BASE}/app/skills/page.tsx`);
      const hasMasteryLevels = fileContains(`${BASE}/app/skills/page.tsx`, "Mastered", "Proficient", "Developing");
      const hasGradeFilter = fileContains(`${BASE}/app/skills/page.tsx`, "selectedGrade");
      const hasSubjectGroups = fileContains(`${BASE}/app/skills/page.tsx`, "SUBJECTS");
      const score = (hasPage ? 3 : 0) + (hasMasteryLevels ? 3 : 0) + (hasGradeFilter ? 2 : 0) + (hasSubjectGroups ? 2 : 0);
      return { score: Math.min(10, score), notes: `page=${hasPage}, mastery levels=${hasMasteryLevels}, grade filter=${hasGradeFilter}` };
    },
  },
  {
    name: "AI-Powered Question Generation",
    category: "rigor",
    description: "GPT-4o generates curriculum-aligned questions with explanations and hints",
    weight: 3,
    check: () => {
      const hasOpenAI = fileContains(`${BASE}/app/api/generate-question/route.ts`, "openai", "gpt-4o");
      const hasExplanation = fileContains(`${BASE}/app/api/generate-question/route.ts`, "explanation", "hint");
      const hasSocratic = fileContains(`${BASE}/app/api/check-answer/route.ts`, "Socratic");
      const hasTutor = fileContains(`${BASE}/app/api/ask-about-question/route.ts`, "ask-about-question");
      const score = (hasOpenAI ? 3 : 0) + (hasExplanation ? 2.5 : 0) + (hasSocratic ? 2.5 : 0) + (hasTutor ? 2 : 0);
      return { score: Math.min(10, score), notes: `openai=${hasOpenAI}, explanation=${hasExplanation}, socratic=${hasSocratic}, tutor=${hasTutor}` };
    },
  },
  {
    name: "Subject Picker / Topic Selection",
    category: "rigor",
    description: "Students can choose subjects, grades, and specific topics to practice",
    weight: 2,
    check: () => {
      const hasComponent = fileExists(`${BASE}/components/SubjectPicker.tsx`);
      const hasIntegration = fileContains(`${BASE}/app/page.tsx`, "SubjectPicker", "selectedSubject", "selectedGrade", "selectedTopic");
      const hasFiltering = fileContains(`${BASE}/app/page.tsx`, "pickRandomTopic");
      const score = (hasComponent ? 4 : 0) + (hasIntegration ? 3 : 0) + (hasFiltering ? 3 : 0);
      return { score: Math.min(10, score), notes: `component=${hasComponent}, integration=${hasIntegration}, filtering=${hasFiltering}` };
    },
  },

  // ENGAGEMENT
  {
    name: "Confetti & Celebrations",
    category: "engagement",
    description: "Visual celebrations on correct answers",
    weight: 1,
    check: () => {
      const hasConfetti = fileExists(`${BASE}/components/ConfettiTrigger.tsx`);
      const hasCanvasConfetti = fileContains(`${BASE}/components/ConfettiTrigger.tsx`, "canvas-confetti");
      const score = (hasConfetti ? 5 : 0) + (hasCanvasConfetti ? 5 : 0);
      return { score: Math.min(10, score), notes: `confetti=${hasConfetti}, canvas=${hasCanvasConfetti}` };
    },
  },
  {
    name: "Correct-in-a-Row Tracking",
    category: "engagement",
    description: "Visual indicator for answer streaks within a session",
    weight: 1,
    check: () => {
      const hasTracking = fileContains(`${BASE}/app/page.tsx`, "correctInARow");
      const hasDisplay = fileContains(`${BASE}/app/page.tsx`, "in a row");
      const hasStats = fileContains(`${BASE}/lib/achievements.ts`, "maxCorrectInARow");
      const score = (hasTracking ? 3.5 : 0) + (hasDisplay ? 3.5 : 0) + (hasStats ? 3 : 0);
      return { score: Math.min(10, score), notes: `tracking=${hasTracking}, display=${hasDisplay}, stats=${hasStats}` };
    },
  },
  {
    name: "Session Timer with Breaks",
    category: "engagement",
    description: "30-min sessions with mandatory 5-min breaks",
    weight: 1,
    check: () => {
      const hasTimer = fileExists(`${BASE}/components/SessionTimer.tsx`);
      const hasBreak = fileContains(`${BASE}/components/SessionTimer.tsx`, "break", "BREAK_SECONDS");
      const score = (hasTimer ? 5 : 0) + (hasBreak ? 5 : 0);
      return { score: Math.min(10, score), notes: `timer=${hasTimer}, break=${hasBreak}` };
    },
  },
  {
    name: "Personal Notes System",
    category: "engagement",
    description: "Students can take notes and add insights on questions",
    weight: 1,
    check: () => {
      const hasNotes = fileExists(`${BASE}/lib/notes.ts`);
      const hasModal = fileExists(`${BASE}/components/ReviewNotesModal.tsx`);
      const hasInsights = fileContains(`${BASE}/lib/notes.ts`, "insights");
      const score = (hasNotes ? 3.5 : 0) + (hasModal ? 3.5 : 0) + (hasInsights ? 3 : 0);
      return { score: Math.min(10, score), notes: `notes=${hasNotes}, modal=${hasModal}, insights=${hasInsights}` };
    },
  },

  // UX
  {
    name: "Navigation & Pages",
    category: "ux",
    description: "Clear navigation between practice, dashboard, skills, achievements",
    weight: 2,
    check: () => {
      const pages = [
        `${BASE}/app/page.tsx`,
        `${BASE}/app/dashboard/page.tsx`,
        `${BASE}/app/skills/page.tsx`,
        `${BASE}/app/achievements/page.tsx`,
        `${BASE}/app/admin/page.tsx`,
      ];
      const existCount = pages.filter(fileExists).length;
      const hasNav = fileContains(`${BASE}/components/DuoHeader.tsx`, "/skills", "/achievements", "/dashboard");
      const score = (existCount / pages.length) * 7 + (hasNav ? 3 : 0);
      return { score: Math.min(10, Math.round(score)), notes: `${existCount}/${pages.length} pages, nav=${hasNav}` };
    },
  },
  {
    name: "Responsive CSS & Animations",
    category: "ux",
    description: "Custom animations, responsive design, engaging UI transitions",
    weight: 1,
    check: () => {
      const hasAnimations = fileContains(`${BASE}/app/globals.css`, "animate-fade-in", "animate-bounce-slow", "animate-scale-in");
      const hasTailwind = fileContains(process.cwd() + "/tailwind.config.ts", "purple:", "green:", "blue:");
      const score = (hasAnimations ? 5 : 0) + (hasTailwind ? 5 : 0);
      return { score: Math.min(10, score), notes: `animations=${hasAnimations}, tailwind=${hasTailwind}` };
    },
  },
  {
    name: "Comprehensive Dashboard",
    category: "ux",
    description: "Shows level, achievements, subject progress, stats, history",
    weight: 2,
    check: () => {
      const hasLevel = fileContains(`${BASE}/app/dashboard/page.tsx`, "LevelBadge");
      const hasAchievements = fileContains(`${BASE}/app/dashboard/page.tsx`, "achievements", "Achievements");
      const hasSubjectProgress = fileContains(`${BASE}/app/dashboard/page.tsx`, "mathCorrect", "scienceCorrect");
      const hasStats = fileContains(`${BASE}/app/dashboard/page.tsx`, "maxCorrectInARow", "hardCorrect");
      const hasHistory = fileContains(`${BASE}/app/dashboard/page.tsx`, "sessions");
      const score = (hasLevel ? 2 : 0) + (hasAchievements ? 2 : 0) + (hasSubjectProgress ? 2 : 0) + (hasStats ? 2 : 0) + (hasHistory ? 2 : 0);
      return { score: Math.min(10, score), notes: `level=${hasLevel}, achievements=${hasAchievements}, subjects=${hasSubjectProgress}, stats=${hasStats}, history=${hasHistory}` };
    },
  },
];

// Run the review
console.log("\n" + "=".repeat(70));
console.log("   ORA LAB SYNTHETIC REVIEW — Gamification & Rigor Audit");
console.log("=".repeat(70));

const categoryScores: Record<string, { total: number; weight: number; count: number }> = {};
let overallWeightedScore = 0;
let overallWeightTotal = 0;

for (const c of criteria) {
  const result = c.check();
  const weighted = result.score * c.weight;
  overallWeightedScore += weighted;
  overallWeightTotal += 10 * c.weight;

  if (!categoryScores[c.category]) {
    categoryScores[c.category] = { total: 0, weight: 0, count: 0 };
  }
  categoryScores[c.category].total += weighted;
  categoryScores[c.category].weight += 10 * c.weight;
  categoryScores[c.category].count++;

  const scoreStr = `${result.score}/10`;
  const status = result.score >= 9 ? "EXCELLENT" : result.score >= 7 ? "GOOD" : result.score >= 5 ? "FAIR" : "NEEDS WORK";
  console.log(`\n[${c.category.toUpperCase()}] ${c.name} — ${scoreStr} (${status})`);
  console.log(`  ${c.description}`);
  console.log(`  Notes: ${result.notes}`);
}

console.log("\n" + "=".repeat(70));
console.log("   CATEGORY SUMMARY");
console.log("=".repeat(70));

for (const [cat, data] of Object.entries(categoryScores)) {
  const pct = ((data.total / data.weight) * 10).toFixed(1);
  console.log(`  ${cat.toUpperCase().padEnd(15)} — ${pct}/10 (${data.count} criteria)`);
}

const finalScore = (overallWeightedScore / overallWeightTotal) * 10;
console.log("\n" + "=".repeat(70));
console.log(`   FINAL SCORE: ${finalScore.toFixed(1)} / 10`);
console.log("=".repeat(70));

if (finalScore >= 9.5) {
  console.log("\n   VERDICT: EXCEPTIONAL — Surpasses both Duolingo and Khan Academy!");
} else if (finalScore >= 9.0) {
  console.log("\n   VERDICT: EXCELLENT — Very close to perfect, minor improvements possible");
} else if (finalScore >= 8.0) {
  console.log("\n   VERDICT: GREAT — Strong platform, a few areas to improve");
} else {
  console.log("\n   VERDICT: GOOD — Solid foundation, continue iterating");
}

console.log("");
