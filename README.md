# The Gauntlet

**Live World Cup prediction streak game powered by TxLINE real-time data.**

Connect your Solana wallet. Predict match events as they happen. Build your streak across 104 World Cup games.

Built for the [TxODDS Consumer and Fan Experiences Hackathon Track](https://superteam.fun/earn/hackathon/world-cup).

---

## What It Does

Every time a significant match event occurs (goal, yellow card, red card, corner), a prediction question appears with a 30-second window to answer. Correct predictions extend your streak. Wrong ones break it. Your streak is shareable as an image card to X/Telegram.

Live leaderboard resets each match day, keeping competition fresh across all 104 World Cup games.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14, Tailwind CSS, Framer Motion |
| Backend | Node.js, Fastify, WebSockets |
| Data | TxLINE SSE streams (scores + odds) |
| Auth | Solana wallet-adapter (Phantom, Backpack, Solflare) |
| Database | Supabase (Postgres) |
| Deploy | Vercel (frontend), Railway (backend) |

---

## TxLINE Endpoints Used

- `POST /auth/guest/start` - Guest JWT for activation
- `POST /api/token/activate` - Activate API token with on-chain subscription
- `GET /api/fixtures/snapshot` - Fetch World Cup fixture list
- `GET /api/scores/stream` (SSE) - Real-time score updates driving all game logic
- `GET /api/scores/historical/:fixtureId` - Historical replay for demo video
- `GET /api/scores/snapshot/:fixtureId` - Current score state on page load
- `GET /api/odds/snapshot/:fixtureId` - Live odds for context in questions

---

## Monorepo Structure

```
gauntlet-wc/
├── apps/
│   ├── web/          Next.js frontend (Vercel)
│   └── server/       Fastify backend + WS + TxLINE consumer (Railway)
├── packages/
│   └── txline/       Shared TxLINE client, types, event detector
└── supabase-schema.sql
```

---

## Setup

### Prerequisites
- Node.js 20+
- A Solana wallet (Phantom recommended)
- Supabase project (free tier is fine)
- TxLINE API token (free World Cup tier - Service Level 12)

### 1. Clone and install
```bash
git clone https://github.com/funsho-ops/gauntlet-wc.git
cd gauntlet-wc
npm install
```

### 2. Set up Supabase
- Create a project at supabase.com
- Run `supabase-schema.sql` in the SQL editor
- Copy your project URL and service role key

### 3. Get TxLINE API token
Follow the [TxLINE Quickstart](https://txline-docs.txodds.com/documentation/quickstart.md):
- Subscribe on-chain with Service Level 12 (free, real-time World Cup data)
- Activate your API token
- Copy the JWT and API token

### 4. Configure env vars
```bash
# Server
cp apps/server/.env.example apps/server/.env
# Fill in TXLINE_API_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_KEY

# Frontend
cp apps/web/.env.example apps/web/.env.local
# Fill in TXLINE_API_TOKEN, TXLINE_JWT, NEXT_PUBLIC_SERVER_URL
```

### 5. Run locally
```bash
npm run dev
# Frontend: http://localhost:3000
# Backend: http://localhost:4000
```

---

## Deploy

**Frontend (Vercel)**
```bash
cd apps/web
vercel --prod
```

**Backend (Railway)**
- Connect GitHub repo to Railway
- Set root directory to `apps/server`
- Add all env vars in Railway dashboard

---

## How Scoring Works

1. TxLINE SSE stream fires a score update
2. Backend detects delta (goal, card, corner, phase change)
3. Question generated and broadcast via WebSocket to all connected clients
4. 30-second window for users to submit predictions
5. Next relevant event auto-resolves the question
6. Streak increments or resets based on correctness

---

## Commercial Path

- **Streak Insurance**: Pay 1 USDT via Solana to save a broken streak once per match
- **Sponsored Predictions**: Betting operators sponsor specific question types
- **Premium Tier**: Odds-aware questions (requires paid TxLINE tier) for sharper predictions
- **Tournaments**: Paid entry prediction pools settled on-chain using TxLINE Merkle proofs

---

## Team

Built by **Funsho Akinbile** ([@funshoakinbile](https://x.com/funshoakinbile)) for the Superteam World Cup Hackathon.

Powered by [TxLINE](https://txline.txodds.com) real-time sports data.
