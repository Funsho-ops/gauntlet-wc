"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GameQuestion } from "@gauntlet/txline";
import { clsx } from "clsx";

interface Props {
  question: GameQuestion;
  onAnswer: (answer: 0 | 1) => void;
  walletAddress: string;
}

export function QuestionCard({ question, onAnswer, walletAddress }: Props) {
  const [timeLeft, setTimeLeft] = useState(30);
  const [answered, setAnswered] = useState<0 | 1 | null>(null);
  const [expired, setExpired] = useState(false);

  const totalMs = question.closeAt - question.openAt;

  useEffect(() => {
    setAnswered(null);
    setExpired(false);

    const interval = setInterval(() => {
      const remaining = Math.max(0, question.closeAt - Date.now());
      setTimeLeft(Math.ceil(remaining / 1000));

      if (remaining <= 0) {
        setExpired(true);
        clearInterval(interval);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [question.id, question.closeAt]);

  function handleAnswer(answer: 0 | 1) {
    if (answered !== null || expired) return;
    setAnswered(answer);
    onAnswer(answer);
  }

  const progress = Math.max(0, (question.closeAt - Date.now()) / totalMs);
  const circumference = 2 * Math.PI * 45; // radius 45
  const dashOffset = circumference * (1 - progress);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.25 }}
        className="bg-card border border-volt/20 rounded-2xl p-5 space-y-5"
      >
        {/* Timer ring + question */}
        <div className="flex items-start gap-4">
          {/* Countdown SVG ring */}
          <div className="relative flex-shrink-0 w-16 h-16">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50" cy="50" r="45"
                fill="none"
                stroke="#1a241a"
                strokeWidth="8"
              />
              <circle
                cx="50" cy="50" r="45"
                fill="none"
                stroke={timeLeft <= 10 ? "#ff4b4b" : "#b9ff4b"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: "stroke-dashoffset 0.2s linear, stroke 0.3s" }}
              />
            </svg>
            <span
              className={clsx(
                "absolute inset-0 flex items-center justify-center font-mono font-bold text-xl",
                timeLeft <= 10 ? "text-danger" : "text-volt"
              )}
            >
              {timeLeft}
            </span>
          </div>

          <div className="flex-1 space-y-1">
            <span className="text-xs font-mono text-white/30 uppercase tracking-widest">
              Predict
            </span>
            <p className="font-display font-semibold text-base leading-snug">
              {question.question}
            </p>
          </div>
        </div>

        {/* Answer options */}
        <div className="grid grid-cols-2 gap-3">
          {question.options.map((option, i) => {
            const idx = i as 0 | 1;
            const isSelected = answered === idx;
            const isDisabled = answered !== null || expired;

            return (
              <button
                key={i}
                onClick={() => handleAnswer(idx)}
                disabled={isDisabled}
                className={clsx(
                  "py-4 px-3 rounded-xl font-display font-semibold text-sm transition-all duration-150 border",
                  isSelected
                    ? "bg-volt text-pitch border-volt"
                    : isDisabled
                    ? "bg-white/5 text-white/20 border-white/5 cursor-not-allowed"
                    : "bg-pitch-light text-white border-white/10 hover:border-volt/40 hover:bg-pitch-mid active:scale-95"
                )}
              >
                {option}
              </button>
            );
          })}
        </div>

        {/* Status */}
        {expired && answered === null && (
          <p className="text-center text-xs font-mono text-white/30">
            Time's up. Watch what happens next.
          </p>
        )}
        {answered !== null && (
          <p className="text-center text-xs font-mono text-volt/70">
            Prediction locked. Waiting for resolution...
          </p>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
