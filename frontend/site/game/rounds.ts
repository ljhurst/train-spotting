import type { Game, Player, StartingDouble } from './types.ts';

/** The domino each round is played on, from the starting double down to zero. */
export function doubles(startingDouble: StartingDouble) {
  return Array.from(
    { length: startingDouble + 1 },
    (_, round) => startingDouble - round,
  );
}

/** A starting zero, then the total after each round. */
export function runningTotals(scores: number[]) {
  let sum = 0;

  return [0, ...scores.map((score) => (sum += score))];
}

export function totalScore(scores: number[]) {
  return scores.reduce((total, score) => total + score, 0);
}

/** Whether every player has a score for every round. */
export function isFinished({ startingDouble, players }: Game) {
  return savedRounds(players) === doubles(startingDouble).length;
}

/** Whether `round`, counted from zero, is one of those already saved. */
export function isRoundSaved(players: Player[], round: number) {
  return round < savedRounds(players);
}

/** How many rounds have been saved. Everyone has a score for each. */
export function savedRounds(players: Player[]) {
  return players[0]?.scores.length ?? 0;
}
