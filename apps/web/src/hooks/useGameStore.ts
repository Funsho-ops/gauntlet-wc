import { create } from "zustand";
import { GameQuestion, ScoreUpdate } from "@gauntlet/txline";

interface GameStore {
  currentQuestion: GameQuestion | null;
  scoreUpdate: ScoreUpdate | null;
  setCurrentQuestion: (q: GameQuestion | null) => void;
  setScoreUpdate: (s: ScoreUpdate) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  currentQuestion: null,
  scoreUpdate: null,
  setCurrentQuestion: (q) => set({ currentQuestion: q }),
  setScoreUpdate: (s) => set({ scoreUpdate: s }),
}));
