"use client";

import { useState } from "react";
import {
  AVAILABLE_POWERUPS,
  getPowerUpState,
  purchasePowerUp,
  activatePowerUp,
  getOwnedCount,
  type PowerUpState,
} from "@/lib/powerups";

interface PowerUpShopProps {
  currentXP: number;
  onXPChange: (newXP: number) => void;
  onActivate: (powerUpId: string) => void;
}

export default function PowerUpShop({ currentXP, onXPChange, onActivate }: PowerUpShopProps) {
  const [state, setState] = useState<PowerUpState>(() => getPowerUpState());
  const [message, setMessage] = useState<string | null>(null);

  const handleBuy = (id: string) => {
    const result = purchasePowerUp(id, currentXP);
    if (result.success) {
      setState(result.state);
      onXPChange(result.newXP);
      setMessage("Purchased!");
      setTimeout(() => setMessage(null), 1500);
    } else {
      setMessage("Not enough XP!");
      setTimeout(() => setMessage(null), 1500);
    }
  };

  const handleActivate = (id: string) => {
    const success = activatePowerUp(id);
    if (success) {
      setState(getPowerUpState());
      onActivate(id);
      setMessage("Activated!");
      setTimeout(() => setMessage(null), 1500);
    }
  };

  return (
    <section className="rounded-3xl border-2 border-duo-gray/10 bg-white p-5 shadow-lg">
      <h3 className="mb-1 text-center text-base font-extrabold text-duo-gray">
        ⚡ Power-Up Shop
      </h3>
      <p className="mb-3 text-center text-xs text-duo-gray-light">
        Spend XP on boosts! You have <span className="font-bold text-duo-blue">{currentXP} XP</span>
      </p>

      {message && (
        <p className="mb-2 text-center text-sm font-bold text-duo-green animate-fade-in">{message}</p>
      )}

      {state.doubleXPRemaining > 0 && (
        <div className="mb-3 rounded-2xl bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-duo-orange/20 p-2 text-center">
          <p className="text-xs font-bold text-duo-orange">
            ⚡ 2x XP active — {state.doubleXPRemaining} questions remaining
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {AVAILABLE_POWERUPS.map((p) => {
          const owned = getOwnedCount(p.id);
          const canAfford = currentXP >= p.cost;
          return (
            <div
              key={p.id}
              className="rounded-2xl border-2 border-duo-gray/10 bg-duo-gray-bg p-3"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{p.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-bold text-duo-gray">{p.name}</p>
                  <p className="text-[10px] text-duo-gray-light">{p.description}</p>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleBuy(p.id)}
                  disabled={!canAfford}
                  className="rounded-xl bg-duo-blue px-3 py-1.5 text-xs font-bold text-white hover:bg-duo-blue-hover disabled:opacity-40"
                >
                  Buy ({p.cost} XP)
                </button>
                {owned > 0 && (
                  <button
                    type="button"
                    onClick={() => handleActivate(p.id)}
                    className="rounded-xl bg-duo-green px-3 py-1.5 text-xs font-bold text-white hover:bg-duo-green-hover"
                  >
                    Use ({owned})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
