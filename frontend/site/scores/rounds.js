export const ROUNDS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

/** A starting zero, then the total after each scored round, as played. */
export function runningTotals(rounds) {
  let sum;
  const totals = Object.entries(rounds)
    .sort((a, b) => parseInt(b[0], 10) - parseInt(a[0], 10))
    .map(([, score]) => {
      sum = (sum || 0) + score;
      return sum;
    });

  return [0, ...totals];
}

export function totalScore(rounds) {
  return Object.values(rounds).reduce((acc, val) => acc + val, 0);
}
