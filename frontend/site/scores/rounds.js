export const ROUNDS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

/**
 * A starting zero, then one entry per round up to the last one scored: the total
 * so far, or null for a round without a score.
 */
export function runningTotals(rounds) {
  const scores = ROUNDS.map((round) => rounds[round]);
  const played = scores.slice(0, scores.findLastIndex(Number.isFinite) + 1);

  let sum = 0;
  const totals = played.map((score) => {
    if (!Number.isFinite(score)) {
      return null;
    }
    sum += score;
    return sum;
  });

  return [0, ...totals];
}

export function totalScore(rounds) {
  return Object.values(rounds).reduce((acc, val) => acc + val, 0);
}
