/** The game: whether play has started, and its players in the order added. */
export function getGame() {
  return (
    JSON.parse(sessionStorage.getItem('game')) ?? {
      started: false,
      players: [],
    }
  );
}

export function saveGame(game) {
  sessionStorage.setItem('game', JSON.stringify(game));
}
