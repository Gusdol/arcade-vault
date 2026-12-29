import { connection } from "next/server";
import type { GameStats, ScoreRow } from "@/app/data/games";
import { createPublicClient, QUERY_TIMEOUT_MS } from "./supabase/public";

const LEADERBOARD_COLUMNS = "game_id, rank, name, score, created_at";

type LeaderboardRecord = {
  game_id: string;
  rank: number;
  name: string;
  score: number;
  created_at: string;
};

type GameStatsRecord = { game_id: string; best: number | null; plays: number };

// En UTC, para que el servidor y el navegador muestren siempre el mismo día.
const dateFormat = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

function toScoreRow({ rank, name, score, created_at }: LeaderboardRecord): ScoreRow {
  return { rank, name, score, date: dateFormat.format(new Date(created_at)) };
}

// Las tres funciones devuelven null si falla la lectura y deben llamarse dentro de <Suspense>.

export async function getLeaderboard(gameId: string, limit: number): Promise<ScoreRow[] | null> {
  await connection();

  try {
    const { data, error } = await createPublicClient()
      .from("leaderboard")
      .select(LEADERBOARD_COLUMNS)
      .eq("game_id", gameId)
      .lte("rank", limit)
      .order("rank")
      .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));

    if (error) throw new Error(error.message);
    return (data as LeaderboardRecord[]).map(toScoreRow);
  } catch (error) {
    console.error("Failed to read the leaderboard:", error);
    return null;
  }
}

// Los juegos sin partidas no aparecen en el resultado.
export async function getAllLeaderboards(
  limit: number,
): Promise<Record<string, ScoreRow[]> | null> {
  await connection();

  try {
    const { data, error } = await createPublicClient()
      .from("leaderboard")
      .select(LEADERBOARD_COLUMNS)
      .lte("rank", limit)
      .order("game_id")
      .order("rank")
      .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));

    if (error) throw new Error(error.message);

    const leaderboards: Record<string, ScoreRow[]> = {};
    for (const record of data as LeaderboardRecord[]) {
      (leaderboards[record.game_id] ??= []).push(toScoreRow(record));
    }
    return leaderboards;
  } catch (error) {
    console.error("Failed to read the leaderboards:", error);
    return null;
  }
}

export async function getAllGameStats(): Promise<Record<string, GameStats> | null> {
  await connection();

  try {
    const { data, error } = await createPublicClient()
      .from("game_stats")
      .select("game_id, best, plays")
      .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));

    if (error) throw new Error(error.message);
    return Object.fromEntries(
      (data as GameStatsRecord[]).map(({ game_id, best, plays }) => [game_id, { best, plays }]),
    );
  } catch (error) {
    console.error("Failed to read the game stats:", error);
    return null;
  }
}
