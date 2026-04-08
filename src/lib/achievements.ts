/** Achievement / badge system */

const ACHIEVEMENTS_KEY = "ashi-gymverse-achievements";
const STATS_KEY = "ashi-gymverse-stats";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: "learning" | "streak" | "mastery" | "special" | "collection";
  hidden?: boolean;
}

export interface AchievementState {
  unlockedAt: string;
}

export interface PlayerStats {
  totalCorrect: number;
  totalWrong: number;
  totalQuestions: number;
  perfectSessions: number;
  subjectsAttempted: string[];
  topicsAttempted: string[];
  topicsPerfected: string[];
  hardCorrect: number;
  easyCorrect: number;
  mediumCorrect: number;
  hintsUsed: number;
  notesWritten: number;
  longestStreak: number;
  totalSessions: number;
  scienceCorrect: number;
  mathCorrect: number;
  laCorrect: number;
  ssCorrect: number;
  questsCompleted: number;
  powerUpsUsed: number;
  dailyChallengesCompleted: number;
  correctInARow: number;
  maxCorrectInARow: number;
}

const DEFAULT_STATS: PlayerStats = {
  totalCorrect: 0,
  totalWrong: 0,
  totalQuestions: 0,
  perfectSessions: 0,
  subjectsAttempted: [],
  topicsAttempted: [],
  topicsPerfected: [],
  hardCorrect: 0,
  easyCorrect: 0,
  mediumCorrect: 0,
  hintsUsed: 0,
  notesWritten: 0,
  longestStreak: 0,
  totalSessions: 0,
  scienceCorrect: 0,
  mathCorrect: 0,
  laCorrect: 0,
  ssCorrect: 0,
  questsCompleted: 0,
  powerUpsUsed: 0,
  dailyChallengesCompleted: 0,
  correctInARow: 0,
  maxCorrectInARow: 0,
};

export const ACHIEVEMENTS: Achievement[] = [
  // Learning milestones
  { id: "first_correct", name: "First Steps", description: "Answer your first question correctly", emoji: "🎯", category: "learning" },
  { id: "ten_correct", name: "Getting Warmed Up", description: "Answer 10 questions correctly", emoji: "🔥", category: "learning" },
  { id: "fifty_correct", name: "Knowledge Seeker", description: "Answer 50 questions correctly", emoji: "📖", category: "learning" },
  { id: "hundred_correct", name: "Century Club", description: "Answer 100 questions correctly", emoji: "💯", category: "learning" },
  { id: "two_fifty_correct", name: "Quiz Wizard", description: "Answer 250 questions correctly", emoji: "🧙‍♀️", category: "learning" },
  { id: "five_hundred_correct", name: "Brainiac", description: "Answer 500 questions correctly", emoji: "🧠", category: "learning" },

  // Streak achievements
  { id: "streak_3", name: "On a Roll", description: "Reach a 3-day streak", emoji: "🌊", category: "streak" },
  { id: "streak_7", name: "Week Warrior", description: "Reach a 7-day streak", emoji: "⚡", category: "streak" },
  { id: "streak_14", name: "Fortnight Fighter", description: "Reach a 14-day streak", emoji: "🛡️", category: "streak" },
  { id: "streak_30", name: "Monthly Master", description: "Reach a 30-day streak", emoji: "🏰", category: "streak" },
  { id: "streak_60", name: "Iron Will", description: "Reach a 60-day streak", emoji: "⚔️", category: "streak" },

  // Mastery / difficulty
  { id: "first_hard", name: "Brave Heart", description: "Answer a hard question correctly", emoji: "💪", category: "mastery" },
  { id: "ten_hard", name: "Hard Mode Hero", description: "Answer 10 hard questions correctly", emoji: "🦸‍♀️", category: "mastery" },
  { id: "five_in_a_row", name: "Hot Streak", description: "Get 5 correct answers in a row", emoji: "🔥", category: "mastery" },
  { id: "ten_in_a_row", name: "Unstoppable", description: "Get 10 correct answers in a row", emoji: "💎", category: "mastery" },
  { id: "twenty_in_a_row", name: "Perfect Machine", description: "Get 20 correct answers in a row", emoji: "🤖", category: "mastery" },
  { id: "topic_mastered", name: "Topic Expert", description: "Perfect mastery in any topic", emoji: "🎓", category: "mastery" },

  // Subject exploration
  { id: "try_all_subjects", name: "Renaissance Learner", description: "Try all 4 subjects", emoji: "🌈", category: "collection" },
  { id: "science_explorer", name: "Lab Coat Hero", description: "Answer 20 Science questions correctly", emoji: "🔬", category: "collection" },
  { id: "math_whiz", name: "Number Ninja", description: "Answer 20 Math questions correctly", emoji: "🧮", category: "collection" },
  { id: "word_smith", name: "Word Wizard", description: "Answer 20 Language Arts questions correctly", emoji: "📝", category: "collection" },
  { id: "history_buff", name: "Time Traveler", description: "Answer 20 Social Studies questions correctly", emoji: "🏛️", category: "collection" },
  { id: "ten_topics", name: "Explorer", description: "Attempt 10 different topics", emoji: "🗺️", category: "collection" },
  { id: "twenty_topics", name: "Adventurer", description: "Attempt 20 different topics", emoji: "🧭", category: "collection" },

  // Special / fun
  { id: "note_taker", name: "Note Taker", description: "Write your first note", emoji: "📝", category: "special" },
  { id: "five_notes", name: "Study Buddy", description: "Write 5 notes", emoji: "📓", category: "special" },
  { id: "first_quest", name: "Quest Starter", description: "Complete your first quest", emoji: "🗡️", category: "special" },
  { id: "five_quests", name: "Quest Champion", description: "Complete 5 quests", emoji: "🏅", category: "special" },
  { id: "first_powerup", name: "Power Up!", description: "Use your first power-up", emoji: "⚡", category: "special" },
  { id: "daily_challenge", name: "Daily Challenger", description: "Complete your first daily challenge", emoji: "📅", category: "special" },
  { id: "five_daily", name: "Challenge Conqueror", description: "Complete 5 daily challenges", emoji: "🎪", category: "special" },
  { id: "all_puppies", name: "Puppy Paradise", description: "Collect all 6 puppies", emoji: "🐾", category: "special" },
  { id: "level_5", name: "Rising Star", description: "Reach Level 5", emoji: "⭐", category: "special" },
  { id: "level_10", name: "Champion", description: "Reach Level 10", emoji: "🏆", category: "special" },
];

export function getPlayerStats(): PlayerStats {
  if (typeof window === "undefined") return { ...DEFAULT_STATS };
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function updatePlayerStats(updates: Partial<PlayerStats>): PlayerStats {
  if (typeof window === "undefined") return { ...DEFAULT_STATS };
  const current = getPlayerStats();
  const next = { ...current, ...updates };
  localStorage.setItem(STATS_KEY, JSON.stringify(next));
  return next;
}

export function incrementStat(key: keyof PlayerStats, amount: number = 1): PlayerStats {
  const current = getPlayerStats();
  const val = current[key];
  if (typeof val === "number") {
    return updatePlayerStats({ [key]: val + amount } as Partial<PlayerStats>);
  }
  return current;
}

export function addToArrayStat(key: "subjectsAttempted" | "topicsAttempted" | "topicsPerfected", value: string): PlayerStats {
  const current = getPlayerStats();
  const arr = current[key];
  if (!arr.includes(value)) {
    return updatePlayerStats({ [key]: [...arr, value] });
  }
  return current;
}

export function getUnlockedAchievements(): Record<string, AchievementState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, AchievementState>;
  } catch {
    return {};
  }
}

export function unlockAchievement(id: string): boolean {
  const current = getUnlockedAchievements();
  if (current[id]) return false;
  current[id] = { unlockedAt: new Date().toISOString() };
  localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(current));
  return true;
}

export function checkAndUnlockAchievements(stats: PlayerStats, xp: number, streak: number, level: number): Achievement[] {
  const newlyUnlocked: Achievement[] = [];

  const checks: [string, boolean][] = [
    ["first_correct", stats.totalCorrect >= 1],
    ["ten_correct", stats.totalCorrect >= 10],
    ["fifty_correct", stats.totalCorrect >= 50],
    ["hundred_correct", stats.totalCorrect >= 100],
    ["two_fifty_correct", stats.totalCorrect >= 250],
    ["five_hundred_correct", stats.totalCorrect >= 500],
    ["streak_3", streak >= 3],
    ["streak_7", streak >= 7],
    ["streak_14", streak >= 14],
    ["streak_30", streak >= 30],
    ["streak_60", streak >= 60],
    ["first_hard", stats.hardCorrect >= 1],
    ["ten_hard", stats.hardCorrect >= 10],
    ["five_in_a_row", stats.maxCorrectInARow >= 5],
    ["ten_in_a_row", stats.maxCorrectInARow >= 10],
    ["twenty_in_a_row", stats.maxCorrectInARow >= 20],
    ["topic_mastered", stats.topicsPerfected.length >= 1],
    ["try_all_subjects", stats.subjectsAttempted.length >= 4],
    ["science_explorer", stats.scienceCorrect >= 20],
    ["math_whiz", stats.mathCorrect >= 20],
    ["word_smith", stats.laCorrect >= 20],
    ["history_buff", stats.ssCorrect >= 20],
    ["ten_topics", stats.topicsAttempted.length >= 10],
    ["twenty_topics", stats.topicsAttempted.length >= 20],
    ["note_taker", stats.notesWritten >= 1],
    ["five_notes", stats.notesWritten >= 5],
    ["first_quest", stats.questsCompleted >= 1],
    ["five_quests", stats.questsCompleted >= 5],
    ["first_powerup", stats.powerUpsUsed >= 1],
    ["daily_challenge", stats.dailyChallengesCompleted >= 1],
    ["five_daily", stats.dailyChallengesCompleted >= 5],
    ["all_puppies", xp >= 135],
    ["level_5", level >= 5],
    ["level_10", level >= 10],
  ];

  for (const [id, condition] of checks) {
    if (condition && unlockAchievement(id)) {
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (ach) newlyUnlocked.push(ach);
    }
  }

  return newlyUnlocked;
}
