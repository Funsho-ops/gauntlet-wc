import {
  TXLINE_BASE_URL,
  buildStreamHeaders,
  parseScoreEvent,
  detectScoreDelta,
  getGuestJwt,
  ScoreUpdate,
  ScoreDelta,
} from "@gauntlet/txline";
import { GameQuestionService } from "./gameQuestion";

export class TxLineStreamService {
  private jwt: string = "";
  private apiToken: string = "";
  private lastScoreByFixture: Map<number, ScoreUpdate> = new Map();
  private questionService: GameQuestionService;
  private wsClients: Set<any> = new Set();

  constructor() {
    this.questionService = new GameQuestionService(this);
  }

  // Called from WebSocket route to register a client
  addWsClient(ws: any) {
    this.wsClients.add(ws);
    ws.on("close", () => this.wsClients.delete(ws));
  }

  broadcast(payload: object) {
    const msg = JSON.stringify(payload);
    for (const client of this.wsClients) {
      try {
        client.send(msg);
      } catch {
        this.wsClients.delete(client);
      }
    }
  }

  async start() {
    this.jwt = await getGuestJwt();
    this.apiToken = process.env.TXLINE_API_TOKEN!;

    console.log("TxLINE stream connecting...");
    this.connectScoreStream();
  }

  private async connectScoreStream() {
    const url = `${TXLINE_BASE_URL}/api/scores/stream`;
    const headers = buildStreamHeaders(this.jwt, this.apiToken);

    const attemptConnect = async () => {
      try {
        const res = await fetch(url, { headers });
        if (!res.ok || !res.body) throw new Error(`Stream error: ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        console.log("TxLINE scores stream connected");

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            const event = parseScoreEvent(line.trim());
            if (!event) continue;
            this.handleScoreUpdate(event);
          }
        }
      } catch (err) {
        console.error("Stream disconnected, reconnecting in 5s...", err);
        setTimeout(attemptConnect, 5000);
      }
    };

    attemptConnect();
  }

  private handleScoreUpdate(update: ScoreUpdate) {
    const prev = this.lastScoreByFixture.get(update.fixtureId);

    if (prev) {
      const deltas = detectScoreDelta(prev, update);
      if (deltas.length > 0) {
        // Broadcast raw score update to all WS clients
        this.broadcast({ type: "SCORE_UPDATE", data: update });

        // Let the question service decide if this triggers a question
        for (const delta of deltas) {
          this.questionService.onDelta(update.fixtureId, delta, update);
        }
      }
    }

    this.lastScoreByFixture.set(update.fixtureId, update);
  }

  // Used for demo replay mode with historical data
  async replayFixture(fixtureId: number, speedMultiplier = 10) {
    const res = await fetch(
      `${TXLINE_BASE_URL}/api/scores/historical/${fixtureId}`,
      {
        headers: {
          Authorization: `Bearer ${this.jwt}`,
          "X-Api-Token": this.apiToken,
        },
      }
    );
    const updates: ScoreUpdate[] = await res.json();
    console.log(`Replaying ${updates.length} events for fixture ${fixtureId}`);

    for (let i = 1; i < updates.length; i++) {
      const delay =
        (updates[i].ts - updates[i - 1].ts) / speedMultiplier;
      await new Promise((r) => setTimeout(r, Math.min(delay, 3000)));
      this.handleScoreUpdate(updates[i]);
    }
  }
}
