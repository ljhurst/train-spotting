/** The game in progress: its players, in the order they joined. */
export function getGame() {
  return JSON.parse(sessionStorage.getItem('game')) ?? { players: [] };
}

export function saveGame(game) {
  sessionStorage.setItem('game', JSON.stringify(game));
}
