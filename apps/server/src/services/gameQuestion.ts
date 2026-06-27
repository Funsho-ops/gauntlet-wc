import { ScoreDelta, ScoreUpdate, GAME_PHASE } from "@gauntlet/txline";
import { TxLineStreamService } from "./txlineStream";

export interface GameQuestion {
  id: string;
  fixtureId: number;
  question: string;
  options: [string, string];
  correctAnswer: 0 | 1 | null; // null until resolved
  triggeredBy: ScoreDelta["type"];
  openAt: number;   // unix ms
  closeAt: number;  // unix ms - 30 seconds window
  resolvedAt?: number;
}

// Questions that trigger based on score events
const QUESTION_TEMPLATES: Array<{
  trigger: ScoreDelta["type"];
  generate: (delta: ScoreDelta, update: ScoreUpdate, home: string, away: string) => string;
  options: [string, string];
  resolver: (delta: ScoreDelta, nextDelta: ScoreDelta | null) => 0 | 1 | null;
}> = [
  {
    trigger: "GOAL",
    generate: (delta, _, home, away) =>
      `${delta.team === "home" ? home : away} just scored! Will there be another goal before halftime?`,
    options: ["Yes, more goals coming", "No, that's it"],
    resolver: () => null, // resolved by next GOAL or PHASE_CHANGE to HT
  },
  {
    trigger: "YELLOW_CARD",
    generate: (delta, _, home, away) =>
      `Yellow card for ${delta.team === "home" ? home : away}. Will there be a red card in this match?`,
    options: ["Red card incoming", "No reds this match"],
    resolver: () => null,
  },
  {
    trigger: "CORNER",
    generate: (delta, update, home, away) => {
      const total = (update.stats?.[7] ?? 0) + (update.stats?.[8] ?? 0);
      return `${total} corners so far. Will there be ${total + 2} or more corners total?`;
    },
    options: [`Yes, ${0 + 2}+ corners`, "No, stays lower"],
    resolver: () => null,
  },
  {
    trigger: "PHASE_CHANGE",
    generate: (delta, update, home, away) =>
      `Second half is starting. Which team scores next?`,
    options: [home, away],
    resolver: () => null,
  },
];

export class GameQuestionService {
  private activeQuestions: Map<string, GameQuestion> = new Map();
  private pendingResolution: Map<string, GameQuestion> = new Map();
  private fixtureTeams: Map<number, { home: string; away: string }> = new Map();
  private stream: TxLineStreamService;

  constructor(stream: TxLineStreamService) {
    this.stream = stream;
  }

  setTeams(fixtureId: number, home: string, away: string) {
    this.fixtureTeams.set(fixtureId, { home, away });
  }

  onDelta(fixtureId: number, delta: ScoreDelta, update: ScoreUpdate) {
    const teams = this.fixtureTeams.get(fixtureId) ?? {
      home: "Home Team",
      away: "Away Team",
    };

    // Don't generate questions during halftime or finished
    if ([GAME_PHASE.HT, GAME_PHASE.F, GAME_PHASE.FET].includes(delta.gamePhase as any)) {
      this.resolveAllPending(fixtureId, delta);
      return;
    }

    const template = QUESTION_TEMPLATES.find((t) => t.trigger === delta.type);
    if (!template) return;

    const now = Date.now();
    const question: GameQuestion = {
      id: `${fixtureId}-${now}-${delta.type}`,
      fixtureId,
      question: template.generate(delta, update, teams.home, teams.away),
      options: template.options,
      correctAnswer: null,
      triggeredBy: delta.type,
      openAt: now,
      closeAt: now + 30_000, // 30 second prediction window
    };

    this.activeQuestions.set(question.id, question);
    this.pendingResolution.set(question.id, question);

    // Broadcast question to all connected clients
    this.stream.broadcast({
      type: "NEW_QUESTION",
      data: question,
    });

    // Auto-close question after 30 seconds
    setTimeout(() => {
      this.closeQuestion(question.id);
    }, 30_000);
  }

  private closeQuestion(questionId: string) {
    const q = this.activeQuestions.get(questionId);
    if (!q) return;
    this.stream.broadcast({ type: "QUESTION_CLOSED", data: { id: questionId } });
  }

  resolveQuestion(questionId: string, correctAnswer: 0 | 1) {
    const q = this.pendingResolution.get(questionId);
    if (!q) return;

    q.correctAnswer = correctAnswer;
    q.resolvedAt = Date.now();
    this.pendingResolution.delete(questionId);

    this.stream.broadcast({
      type: "QUESTION_RESOLVED",
      data: { id: questionId, correctAnswer },
    });
  }

  private resolveAllPending(fixtureId: number, delta: ScoreDelta) {
    for (const [id, q] of this.pendingResolution) {
      if (q.fixtureId === fixtureId) {
        // Simple resolution: PHASE_CHANGE to HT resolves "more goals" questions as No
        if (delta.type === "PHASE_CHANGE" && q.triggeredBy === "GOAL") {
          this.resolveQuestion(id, 1);
        }
      }
    }
  }

  getActiveQuestions(fixtureId: number): GameQuestion[] {
    return Array.from(this.activeQuestions.values()).filter(
      (q) => q.fixtureId === fixtureId && q.closeAt > Date.now()
    );
  }
}
