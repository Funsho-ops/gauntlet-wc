"use client";

import Link from "next/link";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useStreakStore } from "@/hooks/useStreakStore";
import { useWallet } from "@solana/wallet-adapter-react";

export function Header() {
  const { connected } = useWallet();
  const streak = useStreakStore((s) => s.streak);

  return (
    <header className="w-full border-b border-white/5 px-4 py-3">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <Link href="/" className="font-display font-bold text-xl tracking-tight">
          The <span className="text-volt">Gauntlet</span>
        </Link>

        <div className="flex items-center gap-4">
          {connected && streak > 0 && (
            <div className="flex items-center gap-1.5 bg-volt/10 border border-volt/20 rounded-full px-3 py-1">
              <span className="text-volt text-sm font-mono font-bold">
                {streak}
              </span>
              <span className="text-volt/70 text-xs">streak</span>
            </div>
          )}
          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
}
