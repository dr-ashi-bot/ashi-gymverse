/** Power-ups system: 2x XP, streak shields, extra hints, extra hearts */

const POWERUPS_KEY = "ashi-gymverse-powerups";

export interface PowerUp {
  id: string;
  name: string;
  description: string;
  emoji: string;
  cost: number; // XP cost to purchase
  duration?: number; // seconds for timed power-ups (null = single use)
}

export interface OwnedPowerUp {
  id: string;
  count: number;
  activeUntil?: number; // timestamp for timed power-ups
}

export const AVAILABLE_POWERUPS: PowerUp[] = [
  { id: "double_xp", name: "Double XP", description: "Earn 2x XP for the next 5 questions", emoji: "⚡", cost: 30, duration: undefined },
  { id: "streak_shield", name: "Streak Shield", description: "Protect your streak for 1 day", emoji: "🛡️", cost: 25 },
  { id: "extra_hearts", name: "Heart Refill", description: "Instantly refill all hearts", emoji: "💖", cost: 15 },
  { id: "hint_token", name: "Super Hint", description: "Get a detailed hint on your next question", emoji: "💡", cost: 10 },
  { id: "freeze_timer", name: "Time Freeze", description: "Pause the session timer for 10 minutes", emoji: "❄️", cost: 20 },
];

export interface PowerUpState {
  owned: OwnedPowerUp[];
  doubleXPRemaining: number; // questions remaining for 2x XP
  streakShieldActive: boolean;
  streakShieldDate: string | null;
}

const DEFAULT_STATE: PowerUpState = {
  owned: [],
  doubleXPRemaining: 0,
  streakShieldActive: false,
  streakShieldDate: null,
};

export function getPowerUpState(): PowerUpState {
  if (typeof window === "undefined") return { ...DEFAULT_STATE };
  try {
    const raw = localStorage.getItem(POWERUPS_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function savePowerUpState(state: PowerUpState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(POWERUPS_KEY, JSON.stringify(state));
}

export function purchasePowerUp(powerUpId: string, currentXP: number): { success: boolean; newXP: number; state: PowerUpState } {
  const powerUp = AVAILABLE_POWERUPS.find((p) => p.id === powerUpId);
  if (!powerUp || currentXP < powerUp.cost) {
    return { success: false, newXP: currentXP, state: getPowerUpState() };
  }

  const state = getPowerUpState();
  const existing = state.owned.find((o) => o.id === powerUpId);
  if (existing) {
    existing.count++;
  } else {
    state.owned.push({ id: powerUpId, count: 1 });
  }
  savePowerUpState(state);
  return { success: true, newXP: currentXP - powerUp.cost, state };
}

export function activatePowerUp(powerUpId: string): boolean {
  const state = getPowerUpState();
  const owned = state.owned.find((o) => o.id === powerUpId);
  if (!owned || owned.count <= 0) return false;

  owned.count--;

  switch (powerUpId) {
    case "double_xp":
      state.doubleXPRemaining = 5;
      break;
    case "streak_shield":
      state.streakShieldActive = true;
      state.streakShieldDate = new Date().toISOString().slice(0, 10);
      break;
    case "freeze_timer":
      // handled by session timer
      break;
  }

  if (owned.count <= 0) {
    state.owned = state.owned.filter((o) => o.id !== powerUpId);
  }

  savePowerUpState(state);
  return true;
}

export function consumeDoubleXP(): boolean {
  const state = getPowerUpState();
  if (state.doubleXPRemaining > 0) {
    state.doubleXPRemaining--;
    savePowerUpState(state);
    return true;
  }
  return false;
}

export function isDoubleXPActive(): boolean {
  return getPowerUpState().doubleXPRemaining > 0;
}

export function isStreakShieldActive(): boolean {
  const state = getPowerUpState();
  if (!state.streakShieldActive) return false;
  const today = new Date().toISOString().slice(0, 10);
  return state.streakShieldDate === today;
}

export function getOwnedCount(powerUpId: string): number {
  const state = getPowerUpState();
  return state.owned.find((o) => o.id === powerUpId)?.count ?? 0;
}
