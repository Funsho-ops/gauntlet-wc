"use client";

import { useRef } from "react";
import html2canvas from "html2canvas";

interface Props {
  streak: number;
  bestStreak: number;
  walletAddress: string;
  onClose: () => void;
}

export function ShareCard({ streak, bestStreak, walletAddress, onClose }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);

  async function handleShare() {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, { scale: 2 });
    const url = canvas.toDataURL("image/png");

    // Try native share first (mobile)
    if (navigator.share) {
      const blob = await (await fetch(url)).blob();
      await navigator.share({
        title: "The Gauntlet",
        text: `My streak is ${streak} on The Gauntlet! Can you beat it?`,
        files: [new File([blob], "gauntlet-streak.png", { type: "image/png" })],
      });
    } else {
      // Fallback: download
      const a = document.createElement("a");
      a.href = url;
      a.download = "gauntlet-streak.png";
      a.click();
    }
  }

  const short = `${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="max-w-sm w-full space-y-4">
        {/* The card to screenshot */}
        <div
          ref={cardRef}
          className="rounded-2xl overflow-hidden p-6 space-y-4"
          style={{
            background: "linear-gradient(135deg, #0a0f0a 0%, #111811 100%)",
            border: "1px solid #b9ff4b33",
          }}
        >
          <div className="text-xs font-mono text-volt/50 uppercase tracking-widest">
            The Gauntlet | World Cup 2026
          </div>

          <div className="space-y-1">
            <div className="text-6xl font-display font-bold text-volt leading-none">
              {streak}
            </div>
            <div className="text-white/40 font-mono text-sm">
              prediction streak
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className="text-white/30 font-mono">Best: <span className="text-white/60">{bestStreak}</span></span>
            <span className="text-white/20">|</span>
            <span className="text-white/30 font-mono">{short}</span>
          </div>

          <div className="text-xs text-white/20 font-mono">
            gauntlet.funshoakinbile.xyz
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleShare}
            className="bg-volt text-pitch font-display font-bold py-3 rounded-xl hover:bg-volt-dim transition-colors"
          >
            Share
          </button>
          <button
            onClick={onClose}
            className="bg-white/5 text-white/60 font-display font-semibold py-3 rounded-xl hover:bg-white/10 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
