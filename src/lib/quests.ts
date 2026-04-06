/** Daily challenges & weekly quest system */

const DAILY_CHALLENGES_KEY = "ashi-gymverse-daily-challenges";
const WEEKLY_QUESTS_KEY = "ashi-gymverse-weekly-quests";

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  emoji: string;
  type: "correct_count" | "subject" | "streak_answers" | "hard_count" | "no_hints";
  target: number;
  progress: number;
  completed: boolean;
  xpReward: number;
}

export interface WeeklyQuest {
  id: string;
  title: string;
  description: string;
  emoji: string;
  target: number;
  progress: number;
  completed: boolean;
  xpReward: number;
  type: "total_correct" | "all_subjects" | "hard_mastery" | "perfect_sessions" | "topic_exploration";
}

interface DailyChallengeStore {
  date: string;
  challenges: DailyChallenge[];
  claimed: boolean;
}

interface WeeklyQuestStore {
  weekStart: string;
  quests: WeeklyQuest[];
  claimed: boolean;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function weekStartStr(): string {
  const d = new Date();
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}

const DAILY_CHALLENGE_TEMPLATES: Omit<DailyChallenge, "id" | "progress" | "completed">[] = [
  { title: "Quick Thinker", description: "Get 5 correct answers", emoji: "⚡", type: "correct_count", target: 5, xpReward: 15 },
  { title: "Knowledge Sprint", description: "Get 8 correct answers", emoji: "🏃", type: "correct_count", target: 8, xpReward: 20 },
  { title: "Math Attack", description: "Get 3 math questions right", emoji: "🧮", type: "subject", target: 3, xpReward: 15 },
  { title: "Science Quest", description: "Get 3 science questions right", emoji: "🔬", type: "subject", target: 3, xpReward: 15 },
  { title: "Word Power", description: "Get 3 language arts questions right", emoji: "📚", type: "subject", target: 3, xpReward: 15 },
  { title: "History Hour", description: "Get 3 social studies questions right", emoji: "🌍", type: "subject", target: 3, xpReward: 15 },
  { title: "Hot Streak", description: "Get 3 correct in a row", emoji: "🔥", type: "streak_answers", target: 3, xpReward: 20 },
  { title: "Challenge Mode", description: "Get 2 hard questions right", emoji: "💪", type: "hard_count", target: 2, xpReward: 25 },
  { title: "Brain Buster", description: "Get 3 hard questions right", emoji: "🧠", type: "hard_count", target: 3, xpReward: 30 },
  { title: "No Peeking", description: "Get 5 right without using hints", emoji: "🙈", type: "no_hints", target: 5, xpReward: 25 },
];

const WEEKLY_QUEST_TEMPLATES: Omit<WeeklyQuest, "id" | "progress" | "completed">[] = [
  { title: "Weekly Scholar", description: "Answer 30 questions correctly this week", emoji: "🎓", target: 30, xpReward: 50, type: "total_correct" },
  { title: "Subject Sampler", description: "Answer questions from all 4 subjects", emoji: "🌈", target: 4, xpReward: 40, type: "all_subjects" },
  { title: "Hard Worker", description: "Get 10 hard questions right this week", emoji: "💎", target: 10, xpReward: 60, type: "hard_mastery" },
  { title: "Explorer", description: "Try 8 different topics this week", emoji: "🗺️", target: 8, xpReward: 45, type: "topic_exploration" },
];

function shuffleAndPick<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

function generateDailyChallenges(): DailyChallenge[] {
  const picked = shuffleAndPick(DAILY_CHALLENGE_TEMPLATES, 3);
  return picked.map((t, i) => ({
    ...t,
    id: `daily_${todayStr()}_${i}`,
    progress: 0,
    completed: false,
  }));
}

function generateWeeklyQuests(): WeeklyQuest[] {
  const picked = shuffleAndPick(WEEKLY_QUEST_TEMPLATES, 2);
  return picked.map((t, i) => ({
    ...t,
    id: `weekly_${weekStartStr()}_${i}`,
    progress: 0,
    completed: false,
  }));
}

export function getDailyChallenges(): DailyChallenge[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DAILY_CHALLENGES_KEY);
    if (raw) {
      const store = JSON.parse(raw) as DailyChallengeStore;
      if (store.date === todayStr()) return store.challenges;
    }
    const challenges = generateDailyChallenges();
    localStorage.setItem(DAILY_CHALLENGES_KEY, JSON.stringify({
      date: todayStr(),
      challenges,
      claimed: false,
    }));
    return challenges;
  } catch {
    return generateDailyChallenges();
  }
}

export function updateDailyChallenge(index: number, progress: number): DailyChallenge[] {
  if (typeof window === "undefined") return [];
  const challenges = getDailyChallenges();
  if (index >= 0 && index < challenges.length && !challenges[index].completed) {
    challenges[index].progress = Math.min(progress, challenges[index].target);
    if (challenges[index].progress >= challenges[index].target) {
      challenges[index].completed = true;
    }
    localStorage.setItem(DAILY_CHALLENGES_KEY, JSON.stringify({
      date: todayStr(),
      challenges,
      claimed: false,
    }));
  }
  return challenges;
}

export function saveDailyChallenges(challenges: DailyChallenge[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(DAILY_CHALLENGES_KEY, JSON.stringify({
    date: todayStr(),
    challenges,
    claimed: false,
  }));
}

export function getWeeklyQuests(): WeeklyQuest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WEEKLY_QUESTS_KEY);
    if (raw) {
      const store = JSON.parse(raw) as WeeklyQuestStore;
      if (store.weekStart === weekStartStr()) return store.quests;
    }
    const quests = generateWeeklyQuests();
    localStorage.setItem(WEEKLY_QUESTS_KEY, JSON.stringify({
      weekStart: weekStartStr(),
      quests,
      claimed: false,
    }));
    return quests;
  } catch {
    return generateWeeklyQuests();
  }
}

export function updateWeeklyQuest(index: number, progress: number): WeeklyQuest[] {
  if (typeof window === "undefined") return [];
  const quests = getWeeklyQuests();
  if (index >= 0 && index < quests.length && !quests[index].completed) {
    quests[index].progress = Math.min(progress, quests[index].target);
    if (quests[index].progress >= quests[index].target) {
      quests[index].completed = true;
    }
    localStorage.setItem(WEEKLY_QUESTS_KEY, JSON.stringify({
      weekStart: weekStartStr(),
      quests,
      claimed: false,
    }));
  }
  return quests;
}

export function saveWeeklyQuests(quests: WeeklyQuest[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(WEEKLY_QUESTS_KEY, JSON.stringify({
    weekStart: weekStartStr(),
    quests,
    claimed: false,
  }));
}

/** Process a correct answer and update all applicable challenges/quests */
export function processCorrectAnswer(opts: {
  subject: string;
  difficulty: string;
  topicId: string;
  usedHint: boolean;
  currentInARow: number;
  weeklySubjects: Set<string>;
  weeklyTopics: Set<string>;
}): { dailyXP: number; weeklyXP: number; dailyCompleted: number; weeklyCompleted: number } {
  let dailyXP = 0;
  let weeklyXP = 0;
  let dailyCompleted = 0;
  let weeklyCompleted = 0;

  const challenges = getDailyChallenges();
  for (let i = 0; i < challenges.length; i++) {
    if (challenges[i].completed) continue;
    const c = challenges[i];
    let shouldIncrement = false;

    switch (c.type) {
      case "correct_count":
        shouldIncrement = true;
        break;
      case "subject":
        if (
          (c.title.toLowerCase().includes("math") && opts.subject === "math") ||
          (c.title.toLowerCase().includes("science") && opts.subject === "science") ||
          (c.title.toLowerCase().includes("word") && opts.subject === "language_arts") ||
          (c.title.toLowerCase().includes("history") && opts.subject === "social_studies")
        ) {
          shouldIncrement = true;
        }
        break;
      case "streak_answers":
        if (opts.currentInARow >= c.target && !c.completed) {
          challenges[i].progress = c.target;
          challenges[i].completed = true;
          dailyXP += c.xpReward;
          dailyCompleted++;
        }
        break;
      case "hard_count":
        shouldIncrement = opts.difficulty === "hard";
        break;
      case "no_hints":
        shouldIncrement = !opts.usedHint;
        break;
    }

    if (shouldIncrement && c.type !== "streak_answers") {
      challenges[i].progress = Math.min(c.progress + 1, c.target);
      if (challenges[i].progress >= c.target && !challenges[i].completed) {
        challenges[i].completed = true;
        dailyXP += c.xpReward;
        dailyCompleted++;
      }
    }
  }
  saveDailyChallenges(challenges);

  const quests = getWeeklyQuests();
  for (let i = 0; i < quests.length; i++) {
    if (quests[i].completed) continue;
    const q = quests[i];
    let shouldIncrement = false;

    switch (q.type) {
      case "total_correct":
        shouldIncrement = true;
        break;
      case "all_subjects":
        opts.weeklySubjects.add(opts.subject);
        quests[i].progress = Math.min(opts.weeklySubjects.size, q.target);
        if (quests[i].progress >= q.target && !quests[i].completed) {
          quests[i].completed = true;
          weeklyXP += q.xpReward;
          weeklyCompleted++;
        }
        break;
      case "hard_mastery":
        shouldIncrement = opts.difficulty === "hard";
        break;
      case "topic_exploration":
        opts.weeklyTopics.add(opts.topicId);
        quests[i].progress = Math.min(opts.weeklyTopics.size, q.target);
        if (quests[i].progress >= q.target && !quests[i].completed) {
          quests[i].completed = true;
          weeklyXP += q.xpReward;
          weeklyCompleted++;
        }
        break;
    }

    if (shouldIncrement && q.type !== "all_subjects" && q.type !== "topic_exploration") {
      quests[i].progress = Math.min(q.progress + 1, q.target);
      if (quests[i].progress >= q.target && !quests[i].completed) {
        quests[i].completed = true;
        weeklyXP += q.xpReward;
        weeklyCompleted++;
      }
    }
  }
  saveWeeklyQuests(quests);

  return { dailyXP, weeklyXP, dailyCompleted, weeklyCompleted };
}
