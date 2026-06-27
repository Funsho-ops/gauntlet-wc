// TxLINE API client wrapper
// Docs: https://txline-docs.txodds.com/llms.txt

export const TXLINE_BASE_URL = "https://txline.txodds.com";
export const TXLINE_DEV_URL = "https://txline-dev.txodds.com";

// ─── Game Phase IDs from Soccer Feed ───────────────────────────────────────
export const GAME_PHASE = {
  NS: 1,    // Not started
  H1: 2,    // First half
  HT: 3,    // Halftime
  H2: 4,    // Second half
  F: 5,     // Finished
  WET: 6,   // Waiting for Extra Time
  ET1: 7,
  HTET: 8,
  ET2: 9,
  FET: 10,
  WPE: 11,
  PE: 12,
  FPE: 13,
  I: 14,    // Interrupted
  A: 15,    // Abandoned
  C: 16,    // Cancelled
  P: 19,    // Postponed
} as const;

export const LIVE_PHASES = [
  GAME_PHASE.H1,
  GAME_PHASE.H2,
  GAME_PHASE.ET1,
  GAME_PHASE.ET2,
  GAME_PHASE.PE,
];

// ─── Score Stat Keys ────────────────────────────────────────────────────────
// Full game: key 1-8. Period: add period multiplier (H1=+1000, H2=+2000)
export const STAT_KEY = {
  P1_GOALS: 1,
  P2_GOALS: 2,
  P1_YELLOW: 3,
  P2_YELLOW: 4,
  P1_RED: 5,
  P2_RED: 6,
  P1_CORNERS: 7,
  P2_CORNERS: 8,
} as const;

// ─── Types ──────────────────────────────────────────────────────────────────
export interface Fixture {
  FixtureId: number;
  Participant1: string;
  Participant2: string;
  StartTime: string;
  CompetitionId: number;
  CompetitionName: string;
}

export interface ScoreUpdate {
  fixtureId: number;
  seq: number;
  ts: number;
  gameState: number; // maps to GAME_PHASE values
  stats: Record<number, number>; // stat key -> value
}

export interface OddsUpdate {
  fixtureId: number;
  messageId: string;
  ts: number;
  market: string;
  participant: string;
  odds: number;
}

// ─── Auth ───────────────────────────────────────────────────────────────────
export async function getGuestJwt(): Promise<string> {
  const res = await fetch(`${TXLINE_BASE_URL}/auth/guest/start`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(`Guest auth failed: ${res.status}`);
  const data = await res.json();
  return data.token;
}

// ─── API Client ─────────────────────────────────────────────────────────────
export function createTxLineClient(jwt: string, apiToken: string) {
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${jwt}`,
    "X-Api-Token": apiToken,
  };

  async function get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${TXLINE_BASE_URL}${path}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    }
    const res = await fetch(url.toString(), { headers });
    if (!res.ok) throw new Error(`TxLINE API error ${res.status}: ${path}`);
    return res.json();
  }

  return {
    // Fixtures
    getFixtures: (competitionId?: number) =>
      get<Fixture[]>("/api/fixtures/snapshot", competitionId
        ? { competitionId: String(competitionId) }
        : undefined
      ),

    // Live scores snapshot for a fixture
    getScoresSnapshot: (fixtureId: number) =>
      get<ScoreUpdate[]>(`/api/scores/snapshot/${fixtureId}`),

    // Live scores updates (current 5-min window)
    getLiveScores: (fixtureId: number) =>
      get<ScoreUpdate[]>(`/api/scores/updates/${fixtureId}`),

    // Historical scores (for demo replay)
    getHistoricalScores: (fixtureId: number) =>
      get<ScoreUpdate[]>(`/api/scores/historical/${fixtureId}`),

    // Live odds snapshot
    getOddsSnapshot: (fixtureId: number) =>
      get<OddsUpdate[]>(`/api/odds/snapshot/${fixtureId}`),
  };
}

// ─── SSE Stream Helpers ─────────────────────────────────────────────────────
// Used server-side in Node.js backend to consume live TxLINE streams

export function buildStreamHeaders(jwt: string, apiToken: string) {
  return {
    Authorization: `Bearer ${jwt}`,
    "X-Api-Token": apiToken,
    Accept: "text/event-stream",
    "Cache-Control": "no-cache",
  };
}

// Parse raw SSE line into typed update
export function parseScoreEvent(raw: string): ScoreUpdate | null {
  try {
    if (!raw.startsWith("data:")) return null;
    return JSON.parse(raw.slice(5).trim()) as ScoreUpdate;
  } catch {
    return null;
  }
}

export function parseOddsEvent(raw: string): OddsUpdate | null {
  try {
    if (!raw.startsWith("data:")) return null;
    return JSON.parse(raw.slice(5).trim()) as OddsUpdate;
  } catch {
    return null;
  }
}

// ─── Event Detector ─────────────────────────────────────────────────────────
// Compares two sequential score updates and returns what changed
export interface ScoreDelta {
  type: "GOAL" | "YELLOW_CARD" | "RED_CARD" | "CORNER" | "PHASE_CHANGE";
  team: "home" | "away";
  newValue: number;
  gamePhase: number;
}

export function detectScoreDelta(
  prev: ScoreUpdate,
  curr: ScoreUpdate
): ScoreDelta[] {
  const deltas: ScoreDelta[] = [];

  const checks: Array<{ key: number; type: ScoreDelta["type"]; team: ScoreDelta["team"] }> = [
    { key: STAT_KEY.P1_GOALS, type: "GOAL", team: "home" },
    { key: STAT_KEY.P2_GOALS, type: "GOAL", team: "away" },
    { key: STAT_KEY.P1_YELLOW, type: "YELLOW_CARD", team: "home" },
    { key: STAT_KEY.P2_YELLOW, type: "YELLOW_CARD", team: "away" },
    { key: STAT_KEY.P1_RED, type: "RED_CARD", team: "home" },
    { key: STAT_KEY.P2_RED, type: "RED_CARD", team: "away" },
    { key: STAT_KEY.P1_CORNERS, type: "CORNER", team: "home" },
    { key: STAT_KEY.P2_CORNERS, type: "CORNER", team: "away" },
  ];

  for (const { key, type, team } of checks) {
    const prevVal = prev.stats?.[key] ?? 0;
    const currVal = curr.stats?.[key] ?? 0;
    if (currVal > prevVal) {
      deltas.push({ type, team, newValue: currVal, gamePhase: curr.gameState });
    }
  }

  if (prev.gameState !== curr.gameState) {
    deltas.push({
      type: "PHASE_CHANGE",
      team: "home",
      newValue: curr.gameState,
      gamePhase: curr.gameState,
    });
  }

  return deltas;
}
