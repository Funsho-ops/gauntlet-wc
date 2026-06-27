import { FastifyInstance } from "fastify";
import { supabase } from "../lib/supabase";

export async function leaderboardRoute(app: FastifyInstance) {
  // Global leaderboard - top 50 by current streak
  app.get("/", async () => {
    const { data, error } = await supabase
      .from("streaks")
      .select("wallet_address, current_streak, best_streak, total_correct, total_answered")
      .order("current_streak", { ascending: false })
      .limit(50);

    if (error) return [];
    return data;
  });

  // Match-day leaderboard - resets per match day
  app.get<{ Params: { matchDay: string } }>(
    "/matchday/:matchDay",
    async (req) => {
      const { data, error } = await supabase
        .from("predictions")
        .select("wallet_address, is_correct")
        .eq("match_day", req.params.matchDay);

      if (error || !data) return [];

      // Aggregate by wallet
      const agg = new Map<string, { correct: number; total: number }>();
      for (const row of data) {
        if (!agg.has(row.wallet_address)) {
          agg.set(row.wallet_address, { correct: 0, total: 0 });
        }
        const entry = agg.get(row.wallet_address)!;
        entry.total++;
        if (row.is_correct) entry.correct++;
      }

      return Array.from(agg.entries())
        .map(([wallet, stats]) => ({ wallet, ...stats }))
        .sort((a, b) => b.correct - a.correct)
        .slice(0, 50);
    }
  );
}
