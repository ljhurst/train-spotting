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
