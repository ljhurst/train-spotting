import { ROUNDS, totalScore } from '../game/rounds.ts';
import type { Player } from '../game/types.ts';

/** The game's results as a downloadable JSON file. */
export function resultsUrl(players: Player[]) {
  const results = buildResults(players, Date.now());

  return `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(results))}`;
}

/** The downloaded document: each player's rounds and total. */
export function buildResults(players: Player[], downloadedAt: number) {
  return {
    game: { downloaded_at: downloadedAt },
    scores: players.map(({ name, color, scores }) => ({
      player: name,
      color,
      // Keyed by domino, so the file says which round each score was.
      rounds: Object.fromEntries(
        scores.map((score, round) => [ROUNDS[round], score]),
      ),
      total: totalScore(scores),
    })),
  };
}
