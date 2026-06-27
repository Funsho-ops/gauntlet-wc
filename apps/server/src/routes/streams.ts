import { FastifyInstance } from "fastify";

export async function streamsRoute(app: FastifyInstance) {
  // WebSocket endpoint - frontend connects here to receive live game events
  app.get("/ws", { websocket: true }, (socket, req) => {
    const streamService = (app as any).streamService;
    streamService.addWsClient(socket);

    socket.send(JSON.stringify({ type: "CONNECTED", ts: Date.now() }));

    socket.on("message", (msg: Buffer) => {
      try {
        const data = JSON.parse(msg.toString());
        // Client can request replay mode for demo
        if (data.type === "REPLAY" && data.fixtureId) {
          streamService.replayFixture(data.fixtureId, data.speed || 10);
        }
      } catch {
        // ignore malformed
      }
    });
  });
}
