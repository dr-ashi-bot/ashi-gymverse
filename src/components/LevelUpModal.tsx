"use client";

import { useEffect, useState } from "react";
import type { LevelInfo } from "@/lib/levels";

interface LevelUpModalProps {
  levelInfo: LevelInfo | null;
  onClose: () => void;
}

export default function LevelUpModal({ levelInfo, onClose }: LevelUpModalProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (levelInfo) {
      const t = setTimeout(() => setShow(true), 100);
      return () => clearTimeout(t);
    }
    setShow(false);
  }, [levelInfo]);

  if (!levelInfo) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-duo-gray/80 p-4"
      onClick={onClose}
    >
      <div
        className={`max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl transition-all duration-500 ${
          show ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-duo-orange to-amber-400 text-5xl shadow-lg animate-bounce-slow">
          {levelInfo.emoji}
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-duo-gray">Level Up!</h2>
        <div className="mt-2 inline-block rounded-full bg-duo-orange/10 px-4 py-1">
          <span className="text-lg font-extrabold text-duo-orange">Level {levelInfo.level}</span>
        </div>
        <p className="mt-2 text-xl font-bold text-duo-gray">{levelInfo.name}</p>
        <p className="mt-1 text-sm text-duo-gray-light">Keep going, you&apos;re doing amazing!</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 rounded-2xl bg-gradient-to-r from-duo-orange to-amber-400 px-8 py-3 font-bold text-white shadow-lg hover:shadow-xl transition-shadow"
        >
          Awesome!
        </button>
      </div>
    </div>
  );
}
