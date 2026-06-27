import { create } from "zustand";
import { persist } from "zustand/middleware";

interface StreakStore {
  streak: number;
  bestStreak: number;
  totalCorrect: number;
  totalAnswered: number;
  incrementStreak: () => void;
  breakStreak: () => void;
  syncFromServer: (data: {
    streak: number;
    bestStreak: number;
    totalCorrect: number;
    totalAnswered: number;
  }) => void;
}

export const useStreakStore = create<StreakStore>()(
  persist(
    (set, get) => ({
      streak: 0,
      bestStreak: 0,
      totalCorrect: 0,
      totalAnswered: 0,

      incrementStreak: () =>
        set((s) => ({
          streak: s.streak + 1,
          bestStreak: Math.max(s.bestStreak, s.streak + 1),
          totalCorrect: s.totalCorrect + 1,
          totalAnswered: s.totalAnswered + 1,
        })),

      breakStreak: () =>
        set((s) => ({
          streak: 0,
          totalAnswered: s.totalAnswered + 1,
        })),

      syncFromServer: (data) => set(data),
    }),
    { name: "gauntlet-streak" }
  )
);
