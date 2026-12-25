import { startingRounds } from './rounds.js';

/** Why the name cannot join the game, or an empty string if it can. */
export function getPlayerNameError(name, scores) {
  if (!name) {
    return 'Enter a player name';
  }

  if (Object.hasOwn(scores, name)) {
    return 'That player is already in the game';
  }

  return '';
}

/** The players with `name` added, unscored. A player already in stays as is. */
export function addPlayer(scores, name, color) {
  if (Object.hasOwn(scores, name)) {
    return scores;
  }

  return { ...scores, [name]: { color, rounds: startingRounds() } };
}

/** The players without `name`. */
export function removePlayer(scores, name) {
  const { [name]: _removed, ...rest } = scores;
  return rest;
}

/** The players with one round's score set for `name`. */
export function setScore(scores, name, round, score) {
  const player = scores[name];
  return {
    ...scores,
    [name]: { ...player, rounds: { ...player.rounds, [round]: score } },
  };
}

/** The same players with every score cleared. */
export function clearScores(scores) {
  return Object.fromEntries(
    Object.entries(scores).map(([name, player]) => [
      name,
      { ...player, rounds: startingRounds() },
    ]),
  );
}
