import type { TrainId } from '../trains.ts';
import { ROUNDS, savedRounds } from './rounds.ts';
import type { Player, Scores } from './types.ts';

/** Why the name cannot join the game, or an empty string if it can. */
export function getPlayerNameError(name: string, players: Player[]) {
  if (!name) {
    return 'Enter a player name';
  }

  if (hasPlayer(players, name)) {
    return 'That player is already in the game';
  }

  return '';
}

/**
 * The players with `name` added, scoring zero for rounds already saved. A player
 * already in stays as is.
 */
export function addPlayer(
  players: Player[],
  name: string,
  color: TrainId,
): Player[] {
  if (hasPlayer(players, name)) {
    return players;
  }

  const missed = ROUNDS.slice(0, savedRounds(players));
  const rounds = Object.fromEntries(missed.map((round) => [round, 0]));

  return [...players, { name, color, rounds }];
}

/** The players without `name`. */
export function removePlayer(players: Player[], name: string) {
  return players.filter((player) => player.name !== name);
}

/** The players with one round's score set for `name`. */
export function setScore(
  players: Player[],
  name: string,
  round: number,
  score: number,
): Player[] {
  return players.map((player) =>
    player.name === name
      ? { ...player, rounds: { ...player.rounds, [round]: score } }
      : player,
  );
}

/** The players with one round scored, from a map of name to score. */
export function saveRound(
  players: Player[],
  round: number,
  scores: Scores,
): Player[] {
  return players.reduce(
    (saved, { name }) =>
      setScore(saved, name, round, scores.get(name) as number),
    players,
  );
}

/** The same players with every score cleared. */
export function clearScores(players: Player[]): Player[] {
  return players.map((player) => ({ ...player, rounds: {} }));
}

function hasPlayer(players: Player[], name: string) {
  return players.some((player) => player.name === name);
}

/** Whether the player has a score in any round. */
export function hasScores({ rounds }: Player) {
  return Object.values(rounds).some(Number.isFinite);
}
