import { savedRounds, totalScore } from './rounds.ts';
import type { Player } from './types.ts';

export type Standing = Pick<Player, 'name' | 'color'> & {
  last: number;
  total: number;
  rank: number;
};

/**
 * The players, lowest total first. Equal totals share a rank; `last` is the score
 * in the latest saved round.
 */
export function standings(players: Player[]): Standing[] {
  const sorted = players
    .map(({ name, color, scores }) => ({
      name,
      color,
      last: scores.at(-1) ?? 0,
      total: totalScore(scores),
    }))
    .sort((a, b) => a.total - b.total);

  return sorted.map((row) => ({
    ...row,
    rank: sorted.findIndex(({ total }) => total === row.total) + 1,
  }));
}

/** The highest single score in a saved round, the earliest if several match. */
export function biggestBlowUp(players: Player[]) {
  const rounds = Array.from({ length: savedRounds(players) }, (_, i) => i);
  const scores = rounds.flatMap((round) =>
    players.map((p) => ({ name: p.name, round, score: p.scores[round] })),
  );
  const [first, ...rest] = scores;

  return rest.reduce(
    (biggest, next) => (next.score > biggest.score ? next : biggest),
    first,
  );
}
