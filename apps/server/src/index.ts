import "dotenv/config";
import Fastify from "fastify";
import fastifyWebsocket from "@fastify/websocket";
import fastifyCors from "@fastify/cors";
import { streamsRoute } from "./routes/streams";
import { gameRoute } from "./routes/game";
import { leaderboardRoute } from "./routes/leaderboard";
import { TxLineStreamService } from "./services/txlineStream";

const app = Fastify({ logger: true });

await app.register(fastifyCors, {
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  methods: ["GET", "POST", "PUT"],
});

await app.register(fastifyWebsocket);

// Boot TxLINE stream service - connects to SSE and broadcasts to WS clients
const streamService = new TxLineStreamService();
app.decorate("streamService", streamService);

// Routes
await app.register(streamsRoute, { prefix: "/streams" });
await app.register(gameRoute, { prefix: "/game" });
await app.register(leaderboardRoute, { prefix: "/leaderboard" });

// Health check
app.get("/health", async () => ({ status: "ok", ts: Date.now() }));

const PORT = Number(process.env.PORT) || 4000;
await app.listen({ port: PORT, host: "0.0.0.0" });
console.log(`Gauntlet server running on port ${PORT}`);

// Start consuming TxLINE SSE streams after server boots
await streamService.start();
