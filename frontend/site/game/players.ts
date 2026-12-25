import type { TrainId } from '../trains.ts';
import { savedRounds } from './rounds.ts';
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

  const scores = Array<number>(savedRounds(players)).fill(0);

  return [...players, { name, color, scores }];
}

/** The players without `name`. */
export function removePlayer(players: Player[], name: string) {
  return players.filter((player) => player.name !== name);
}

/** The players with the score for one saved round changed for `name`. */
export function setScore(
  players: Player[],
  name: string,
  round: number,
  score: number,
): Player[] {
  return players.map((player) =>
    player.name === name
      ? { ...player, scores: player.scores.with(round, score) }
      : player,
  );
}

/** The players with one more round scored, from a map of name to score. */
export function saveRound(players: Player[], scores: Scores): Player[] {
  return players.map((player) => ({
    ...player,
    scores: [...player.scores, scores.get(player.name) as number],
  }));
}

/** The same players with every score cleared. */
export function clearScores(players: Player[]): Player[] {
  return players.map((player) => ({ ...player, scores: [] }));
}

function hasPlayer(players: Player[], name: string) {
  return players.some((player) => player.name === name);
}

/** Whether the player has a score in any round. */
export function hasScores({ scores }: Player) {
  return scores.length > 0;
}
