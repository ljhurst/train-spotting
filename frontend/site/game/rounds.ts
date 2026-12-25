import type { Player } from './types.ts';

// A score that was cleared is read back as null.
type Rounds = Record<number, number | null>;

export const ROUNDS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

/**
 * A starting zero, then one entry per round up to the last one scored: the total
 * so far, or null for a round without a score.
 */
export function runningTotals(rounds: Rounds) {
  const scores = ROUNDS.map((round) => rounds[round]);
  const played = scores.slice(0, scores.findLastIndex(Number.isFinite) + 1);

  let sum = 0;
  const totals = played.map((score) => {
    if (!Number.isFinite(score)) {
      return null;
    }
    sum += score as number;
    return sum;
  });

  return [0, ...totals];
}

export function totalScore(rounds: Rounds) {
  return Object.values(rounds).reduce<number>(
    (acc, val) => acc + (val ?? 0),
    0,
  );
}

/** Whether every player has a score for every round. */
export function isFinished(players: Player[]) {
  return savedRounds(players) === ROUNDS.length;
}

/** Whether the round at `index` is one of those already saved. */
export function isRoundSaved(players: Player[], index: number) {
  return index < savedRounds(players);
}

/** How many rounds, from the first, have a score for every player. */
export function savedRounds(players: Pick<Player, 'rounds'>[]) {
  if (players.length === 0) {
    return 0;
  }

  const unsaved = ROUNDS.findIndex(
    (round) => !players.every(({ rounds }) => Number.isFinite(rounds[round])),
  );

  return unsaved === -1 ? ROUNDS.length : unsaved;
}
