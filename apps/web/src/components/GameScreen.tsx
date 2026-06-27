"use client";

import { useEffect, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useGameStore } from "@/hooks/useGameStore";
import { useStreakStore } from "@/hooks/useStreakStore";
import { QuestionCard } from "./QuestionCard";
import { StreakDisplay } from "./StreakDisplay";
import { LiveScoreBar } from "./LiveScoreBar";
import { Leaderboard } from "./Leaderboard";
import { ShareCard } from "./ShareCard";
import { GameQuestion } from "@gauntlet/txline";

const SERVER_WS_URL = process.env.NEXT_PUBLIC_SERVER_WS_URL || "ws://localhost:4000/streams/ws";

export function GameScreen({ fixtureId }: { fixtureId: number }) {
  const { publicKey } = useWallet();
  const walletAddress = publicKey?.toBase58() ?? "";

  const { currentQuestion, scoreUpdate, setCurrentQuestion, setScoreUpdate } = useGameStore();
  const { streak, bestStreak, incrementStreak, breakStreak } = useStreakStore();

  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);

  // Connect to WebSocket
  useEffect(() => {
    const ws = new WebSocket(SERVER_WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      ws.send(JSON.stringify({ type: "JOIN_FIXTURE", fixtureId }));
    };

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        handleServerMessage(msg);
      } catch {}
    };

    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    return () => ws.close();
  }, [fixtureId]);

  function handleServerMessage(msg: { type: string; data: any }) {
    switch (msg.type) {
      case "SCORE_UPDATE":
        setScoreUpdate(msg.data);
        break;

      case "NEW_QUESTION":
        setCurrentQuestion(msg.data as GameQuestion);
        break;

      case "QUESTION_RESOLVED":
        if (currentQuestion?.id === msg.data.id) {
          // Will be handled by QuestionCard after user submits
        }
        break;
    }
  }

  async function handleAnswer(answer: 0 | 1) {
    if (!currentQuestion || !walletAddress) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/game/predict`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletAddress,
            questionId: currentQuestion.id,
            fixtureId,
            answer,
          }),
        }
      );

      if (res.ok) {
        // Optimistically track - real resolution comes from WS
        incrementStreak();
      }
    } catch (err) {
      console.error("Failed to submit prediction:", err);
    }
  }

  return (
    <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-4 pb-16 space-y-4 pt-4">
      {/* Connection status */}
      <div className="flex items-center gap-2">
        <span
          className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-volt" : "bg-white/20"}`}
        />
        <span className="text-xs font-mono text-white/30">
          {connected ? "Live" : "Connecting..."}
        </span>
      </div>

      {/* Live score bar */}
      {scoreUpdate && <LiveScoreBar update={scoreUpdate} />}

      {/* Streak display */}
      <StreakDisplay
        streak={streak}
        bestStreak={bestStreak}
        onShare={() => setShowShareCard(true)}
      />

      {/* Active question */}
      {currentQuestion ? (
        <QuestionCard
          question={currentQuestion}
          onAnswer={handleAnswer}
          walletAddress={walletAddress}
        />
      ) : (
        <div className="bg-card border border-white/5 rounded-xl p-8 text-center space-y-2">
          <div className="text-2xl">⚡</div>
          <p className="text-white/60 font-display">
            Waiting for the next match event...
          </p>
          <p className="text-white/30 text-sm">
            Questions appear automatically when goals, cards, and corners happen
          </p>
        </div>
      )}

      {/* Leaderboard */}
      <Leaderboard fixtureId={fixtureId} walletAddress={walletAddress} />

      {/* Share card modal */}
      {showShareCard && (
        <ShareCard
          streak={streak}
          bestStreak={bestStreak}
          walletAddress={walletAddress}
          onClose={() => setShowShareCard(false)}
        />
      )}
    </div>
  );
}
