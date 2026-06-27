import { FastifyInstance } from "fastify";
import { supabase } from "../lib/supabase";

export async function gameRoute(app: FastifyInstance) {
  // Submit a prediction
  app.post<{
    Body: {
      walletAddress: string;
      questionId: string;
      fixtureId: number;
      answer: 0 | 1;
    };
  }>("/predict", async (req, reply) => {
    const { walletAddress, questionId, fixtureId, answer } = req.body;

    if (!walletAddress || !questionId || answer === undefined) {
      return reply.status(400).send({ error: "Missing required fields" });
    }

    // Check if question is still open
    const closeAt = parseInt(questionId.split("-")[1]) + 30_000;
    if (Date.now() > closeAt) {
      return reply.status(400).send({ error: "Question window closed" });
    }

    // Prevent double submission
    const { data: existing } = await supabase
      .from("predictions")
      .select("id")
      .eq("wallet_address", walletAddress)
      .eq("question_id", questionId)
      .single();

    if (existing) {
      return reply.status(400).send({ error: "Already submitted for this question" });
    }

    const { error } = await supabase.from("predictions").insert({
      wallet_address: walletAddress,
      question_id: questionId,
      fixture_id: fixtureId,
      answer,
      submitted_at: new Date().toISOString(),
    });

    if (error) {
      app.log.error(error);
      return reply.status(500).send({ error: "Failed to save prediction" });
    }

    return { success: true };
  });

  // Get user's current streak
  app.get<{ Params: { wallet: string } }>(
    "/streak/:wallet",
    async (req, reply) => {
      const { wallet } = req.params;

      const { data, error } = await supabase
        .from("streaks")
        .select("*")
        .eq("wallet_address", wallet)
        .single();

      if (error || !data) {
        return { streak: 0, bestStreak: 0, totalCorrect: 0, totalAnswered: 0 };
      }

      return {
        streak: data.current_streak,
        bestStreak: data.best_streak,
        totalCorrect: data.total_correct,
        totalAnswered: data.total_answered,
      };
    }
  );

  // Get active questions for a fixture
  app.get<{ Params: { fixtureId: string } }>(
    "/questions/:fixtureId",
    async (req, reply) => {
      const streamService = (app as any).streamService;
      const questions = streamService.questionService.getActiveQuestions(
        parseInt(req.params.fixtureId)
      );
      return questions;
    }
  );
}
