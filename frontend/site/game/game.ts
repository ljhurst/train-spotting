import type { TrainId } from '../trains.ts';
import {
  addPlayer,
  clearScores,
  removePlayer,
  saveRound,
  setScore,
} from './players.ts';
import { isFinished } from './rounds.ts';
import type {
  ClearChoice,
  Game,
  Phase,
  Scores,
  StartingDouble,
} from './types.ts';

/** A full game that nobody has joined. */
export function newGame(): Game {
  return { started: false, startingDouble: 12, players: [] };
}

/** Which part of the game this is: 'setup', 'play' or 'finished'. */
export function phase(game: Game): Phase {
  if (!game.started) {
    return 'setup';
  }

  return isFinished(game) ? 'finished' : 'play';
}

/** Whether there are enough players to play. */
export function canStart({ players }: Game) {
  return players.length >= 2;
}

/** The game at another length. It is fixed once play starts. */
export function setLength(game: Game, startingDouble: StartingDouble): Game {
  return game.started ? game : { ...game, startingDouble };
}

export function start(game: Game): Game {
  return { ...game, started: true };
}

/** The game with a player added. */
export function join(game: Game, name: string, color: TrainId): Game {
  return { ...game, players: addPlayer(game.players, name, color) };
}

/** The game without a player. With nobody left there is no game to be in. */
export function leave(game: Game, name: string): Game {
  const players = removePlayer(game.players, name);

  return { ...game, started: game.started && players.length > 0, players };
}

/** Saves the round being played, from a map of name to score. */
export function playRound(game: Game, scores: Scores): Game {
  return { ...game, players: saveRound(game.players, scores) };
}

/** Changes one player's score in a round. */
export function correctScore(
  game: Game,
  name: string,
  round: number,
  score: number,
): Game {
  return { ...game, players: setScore(game.players, name, round, score) };
}

/** Back to setup with no scores. Keeping the players keeps the length too. */
export function reset(game: Game, { keepPlayers }: ClearChoice): Game {
  return keepPlayers
    ? { ...game, started: false, players: clearScores(game.players) }
    : newGame();
}
