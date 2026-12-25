import { doubles, totalScore } from '../game/rounds.ts';
import type { Game } from '../game/types.ts';

/** The game's results as a downloadable JSON file. */
export function resultsUrl(game: Game) {
  const results = buildResults(game, Date.now());

  return `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(results))}`;
}

/** The downloaded document: each player's rounds and total. */
export function buildResults(
  { startingDouble, players }: Game,
  downloadedAt: number,
) {
  const dominoes = doubles(startingDouble);

  return {
    game: { downloaded_at: downloadedAt },
    scores: players.map(({ name, color, scores }) => ({
      player: name,
      color,
      // Keyed by domino, so the file says which round each score was.
      rounds: Object.fromEntries(
        scores.map((score, round) => [dominoes[round], score]),
      ),
      total: totalScore(scores),
    })),
  };
}
