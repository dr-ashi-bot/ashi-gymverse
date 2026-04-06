/** XP-based level system with fun named levels */

const LEVEL_STORAGE_KEY = "ashi-gymverse-level-data";

export interface LevelInfo {
  level: number;
  name: string;
  emoji: string;
  xpRequired: number;
  xpForNext: number | null;
}

export const LEVELS: Omit<LevelInfo, "xpForNext">[] = [
  { level: 1, name: "Beginner Tumbler", emoji: "🌱", xpRequired: 0 },
  { level: 2, name: "Cartwheel Kid", emoji: "🤸", xpRequired: 15 },
  { level: 3, name: "Balance Beam Star", emoji: "⭐", xpRequired: 35 },
  { level: 4, name: "Vault Jumper", emoji: "🏅", xpRequired: 60 },
  { level: 5, name: "Flip Master", emoji: "🔥", xpRequired: 100 },
  { level: 6, name: "Parallel Bars Pro", emoji: "💪", xpRequired: 150 },
  { level: 7, name: "Ring Swinger", emoji: "🎯", xpRequired: 220 },
  { level: 8, name: "Floor Routine Ace", emoji: "💎", xpRequired: 300 },
  { level: 9, name: "Pommel Horse Hero", emoji: "🦁", xpRequired: 400 },
  { level: 10, name: "Gymnastics Champion", emoji: "🏆", xpRequired: 520 },
  { level: 11, name: "Diamond Gymnast", emoji: "💠", xpRequired: 660 },
  { level: 12, name: "Platinum Performer", emoji: "🌟", xpRequired: 820 },
  { level: 13, name: "Legendary Athlete", emoji: "👑", xpRequired: 1000 },
  { level: 14, name: "Mythic Champion", emoji: "🔮", xpRequired: 1250 },
  { level: 15, name: "Galactic Gymnast", emoji: "🚀", xpRequired: 1550 },
];

export function getLevelForXP(xp: number): LevelInfo {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.xpRequired) {
      current = lvl;
    } else {
      break;
    }
  }
  const nextIdx = LEVELS.findIndex((l) => l.level === current.level) + 1;
  const xpForNext = nextIdx < LEVELS.length ? LEVELS[nextIdx].xpRequired : null;
  return { ...current, xpForNext };
}

export function getXPProgressInLevel(xp: number): { current: number; needed: number; percent: number } {
  const level = getLevelForXP(xp);
  if (level.xpForNext === null) return { current: 0, needed: 0, percent: 100 };
  const currentInLevel = xp - level.xpRequired;
  const needed = level.xpForNext - level.xpRequired;
  return {
    current: currentInLevel,
    needed,
    percent: Math.min(100, Math.round((currentInLevel / needed) * 100)),
  };
}

interface StoredLevelData {
  lastSeenLevel: number;
}

export function getStoredLevelData(): StoredLevelData {
  if (typeof window === "undefined") return { lastSeenLevel: 1 };
  try {
    const raw = localStorage.getItem(LEVEL_STORAGE_KEY);
    if (!raw) return { lastSeenLevel: 1 };
    return JSON.parse(raw) as StoredLevelData;
  } catch {
    return { lastSeenLevel: 1 };
  }
}

export function setStoredLevelData(data: StoredLevelData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LEVEL_STORAGE_KEY, JSON.stringify(data));
}

export function checkLevelUp(xp: number): LevelInfo | null {
  const level = getLevelForXP(xp);
  const stored = getStoredLevelData();
  if (level.level > stored.lastSeenLevel) {
    setStoredLevelData({ lastSeenLevel: level.level });
    return level;
  }
  return null;
}
