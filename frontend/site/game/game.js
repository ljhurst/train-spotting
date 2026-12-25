import {
  addPlayer,
  clearScores,
  removePlayer,
  saveRound,
  setScore,
} from './players.js';
import { isFinished, ROUNDS, savedRounds } from './rounds.js';

/**
 * @typedef {{ name: string, color: string, rounds: Record<number, number> }} Player
 * @typedef {{ started: boolean, players: Player[] }} Game
 */

/** Which part of the game this is: 'setup', 'play' or 'finished'. */
export function phase({ started, players }) {
  if (!started) {
    return 'setup';
  }

  return isFinished(players) ? 'finished' : 'play';
}

/** Whether there are enough players to play. */
export function canStart({ players }) {
  return players.length >= 2;
}

export function start(game) {
  return { ...game, started: true };
}

/** The game with a player added. */
export function join(game, name, color) {
  return { ...game, players: addPlayer(game.players, name, color) };
}

/** The game without a player. With nobody left there is no game to be in. */
export function leave(game, name) {
  const players = removePlayer(game.players, name);

  return { ...game, started: game.started && players.length > 0, players };
}

/** Saves the round being played, from a map of name to score. */
export function playRound(game, scores) {
  const round = ROUNDS[savedRounds(game.players)];

  return { ...game, players: saveRound(game.players, round, scores) };
}

/** Changes one player's score in a round. */
export function correctScore(game, name, round, score) {
  return { ...game, players: setScore(game.players, name, round, score) };
}

/** Back to setup with no scores, with or without the same players. */
export function reset(game, { keepPlayers }) {
  return {
    started: false,
    players: keepPlayers ? clearScores(game.players) : [],
  };
}
