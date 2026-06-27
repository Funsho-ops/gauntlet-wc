"use client";

import { useEffect, useState } from "react";

interface LeaderboardEntry {
  wallet_address: string;
  current_streak: number;
  best_streak: number;
  total_correct: number;
  total_answered: number;
}

interface Props {
  fixtureId: number;
  walletAddress: string;
}

function shortWallet(w: string) {
  return `${w.slice(0, 4)}...${w.slice(-4)}`;
}

export function Leaderboard({ fixtureId, walletAddress }: Props) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/leaderboard`
        );
        const data = await res.json();
        setEntries(data);
      } catch {}
    }
    load();
    const interval = setInterval(load, 15_000);
    return () => clearInterval(interval);
  }, []);

  if (entries.length === 0) return null;

  return (
    <div className="bg-card border border-white/5 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-white/5">
        <span className="text-xs font-mono text-white/30 uppercase tracking-widest">
          Leaderboard
        </span>
      </div>
      <div className="divide-y divide-white/5">
        {entries.slice(0, 10).map((entry, i) => {
          const isMe = entry.wallet_address === walletAddress;
          return (
            <div
              key={entry.wallet_address}
              className={`flex items-center gap-3 px-4 py-3 ${
                isMe ? "bg-volt/5" : ""
              }`}
            >
              <span className="text-xs font-mono text-white/20 w-5">
                {i + 1}
              </span>
              <span
                className={`text-sm font-mono flex-1 ${
                  isMe ? "text-volt" : "text-white/60"
                }`}
              >
                {shortWallet(entry.wallet_address)}
                {isMe && (
                  <span className="ml-2 text-xs text-volt/50">you</span>
                )}
              </span>
              <span className="font-display font-bold text-volt">
                {entry.current_streak}
              </span>
              <span className="text-xs text-white/20 font-mono">streak</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
