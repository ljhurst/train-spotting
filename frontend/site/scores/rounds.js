export const ROUNDS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

/** A player's rounds before any score: a zero ahead of the first round. */
export function startingRounds() {
  return { 13: 0 };
}

/** The total after each scored round, in the order the rounds are played. */
export function runningTotals(rounds) {
  let sum;
  return Object.entries(rounds)
    .sort((a, b) => parseInt(b[0], 10) - parseInt(a[0], 10))
    .map(([, score]) => {
      sum = (sum || 0) + score;
      return sum;
    });
}

export function totalScore(rounds) {
  return Object.values(rounds).reduce((acc, val) => acc + val, 0);
}
