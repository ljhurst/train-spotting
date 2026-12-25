/** Why the name cannot join the game, or an empty string if it can. */
export function getPlayerNameError(name, players) {
  if (!name) {
    return 'Enter a player name';
  }

  if (hasPlayer(players, name)) {
    return 'That player is already in the game';
  }

  return '';
}

/** The players with `name` added, unscored. A player already in stays as is. */
export function addPlayer(players, name, color) {
  if (hasPlayer(players, name)) {
    return players;
  }

  return [...players, { name, color, rounds: {} }];
}

/** The players without `name`. */
export function removePlayer(players, name) {
  return players.filter((player) => player.name !== name);
}

/** The players with one round's score set for `name`. */
export function setScore(players, name, round, score) {
  return players.map((player) =>
    player.name === name
      ? { ...player, rounds: { ...player.rounds, [round]: score } }
      : player,
  );
}

/** The same players with every score cleared. */
export function clearScores(players) {
  return players.map((player) => ({ ...player, rounds: {} }));
}

function hasPlayer(players, name) {
  return players.some((player) => player.name === name);
}

export function hasScores({ rounds }) {
  return Object.values(rounds).some(Number.isFinite);
}
