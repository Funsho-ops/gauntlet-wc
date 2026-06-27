"use client";

import { useParams } from "next/navigation";
import { GameScreen } from "@/components/GameScreen";
import { Header } from "@/components/Header";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

export default function MatchPage() {
  const { fixtureId } = useParams<{ fixtureId: string }>();
  const { connected } = useWallet();

  if (!connected) {
    return (
      <main className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-4">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold font-display">Connect to Play</h2>
            <p className="text-white/50">You need a Solana wallet to join The Gauntlet</p>
          </div>
          <WalletMultiButton />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <GameScreen fixtureId={parseInt(fixtureId)} />
    </main>
  );
}
