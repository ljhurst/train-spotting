import { ROUNDS, savedRounds, totalScore } from './rounds.ts';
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
  const latest = ROUNDS[savedRounds(players) - 1];
  const sorted = players
    .map(({ name, color, rounds }) => ({
      name,
      color,
      last: rounds[latest],
      total: totalScore(rounds),
    }))
    .sort((a, b) => a.total - b.total);

  return sorted.map((row) => ({
    ...row,
    rank: sorted.findIndex(({ total }) => total === row.total) + 1,
  }));
}

/** The highest single score in a saved round, the earliest if several match. */
export function biggestBlowUp(players: Player[]) {
  const scores = ROUNDS.slice(0, savedRounds(players)).flatMap((round) =>
    players.map(({ name, rounds }) => ({ name, round, score: rounds[round] })),
  );
  const [first, ...rest] = scores;

  return rest.reduce(
    (biggest, next) => (next.score > biggest.score ? next : biggest),
    first,
  );
}
