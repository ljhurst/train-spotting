import { newGame } from '../game/game.ts';
import type { Game } from '../game/types.ts';

/** The game: whether play has started, and its players in the order added. */
export function getGame(): Game {
  const saved = sessionStorage.getItem('game');

  return saved === null ? newGame() : (JSON.parse(saved) as Game);
}

export function saveGame(game: Game) {
  sessionStorage.setItem('game', JSON.stringify(game));
}
