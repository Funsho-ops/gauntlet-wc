"use client";

import { ScoreUpdate, GAME_PHASE } from "@gauntlet/txline";

const PHASE_LABELS: Record<number, string> = {
  1: "NS", 2: "H1", 3: "HT", 4: "H2", 5: "FT",
  6: "WET", 7: "ET1", 8: "HTET", 9: "ET2", 10: "FET",
  11: "WPE", 12: "PEN", 13: "FPE",
};

interface Props {
  update: ScoreUpdate;
  homeTeam?: string;
  awayTeam?: string;
}

export function LiveScoreBar({ update, homeTeam = "Home", awayTeam = "Away" }: Props) {
  const homeGoals = update.stats?.[1] ?? 0;
  const awayGoals = update.stats?.[2] ?? 0;
  const phase = PHASE_LABELS[update.gameState] ?? "—";
  const isLive = [GAME_PHASE.H1, GAME_PHASE.H2, GAME_PHASE.ET1, GAME_PHASE.ET2].includes(
    update.gameState as any
  );

  return (
    <div className="bg-pitch-mid border border-white/5 rounded-xl px-5 py-3">
      <div className="flex items-center justify-between">
        <span className="font-display font-semibold text-sm text-white/80 truncate max-w-[30%]">
          {homeTeam}
        </span>

        <div className="flex items-center gap-3">
          <span className="font-mono font-bold text-2xl text-white">{homeGoals}</span>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-white/20 text-lg">:</span>
            <span
              className={`text-xs font-mono px-2 py-0.5 rounded-full ${
                isLive
                  ? "bg-volt/15 text-volt"
                  : "bg-white/5 text-white/30"
              }`}
            >
              {phase}
            </span>
          </div>
          <span className="font-mono font-bold text-2xl text-white">{awayGoals}</span>
        </div>

        <span className="font-display font-semibold text-sm text-white/80 truncate max-w-[30%] text-right">
          {awayTeam}
        </span>
      </div>
    </div>
  );
}
