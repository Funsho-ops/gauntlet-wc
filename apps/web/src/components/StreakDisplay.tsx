"use client";

import { motion } from "framer-motion";

interface Props {
  streak: number;
  bestStreak: number;
  onShare: () => void;
}

export function StreakDisplay({ streak, bestStreak, onShare }: Props) {
  return (
    <div className="bg-card border border-white/5 rounded-xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <div className="text-center">
          <motion.div
            key={streak}
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 0.3 }}
            className="text-3xl font-display font-bold text-volt"
          >
            {streak}
          </motion.div>
          <div className="text-xs font-mono text-white/30 uppercase tracking-widest">
            Streak
          </div>
        </div>

        <div className="w-px h-8 bg-white/10" />

        <div className="text-center">
          <div className="text-xl font-display font-bold text-white/50">
            {bestStreak}
          </div>
          <div className="text-xs font-mono text-white/20 uppercase tracking-widest">
            Best
          </div>
        </div>
      </div>

      <button
        onClick={onShare}
        className="text-xs font-mono text-white/40 hover:text-volt transition-colors px-3 py-1.5 border border-white/10 rounded-lg hover:border-volt/30"
      >
        Share
      </button>
    </div>
  );
}
