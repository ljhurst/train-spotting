import { describe, expect, it } from 'vitest';
import {
  canStart,
  correctScore,
  join,
  leave,
  phase,
  playRound,
  reset,
  start,
} from '../../site/game/game.ts';
import { ROUNDS } from '../../site/game/rounds.ts';
import type { Game } from '../../site/game/types.ts';

const empty: Game = { started: false, players: [] };
const ann = join(empty, 'Ann', 'red');
const both = join(ann, 'Bob', 'blue');
const scores = new Map([
  ['Ann', 3],
  ['Bob', 5],
]);
const roundsOf = (game: Game) => game.players.map(({ rounds }) => rounds);

describe('game', () => {
  it('needs two players to start', () => {
    expect(canStart(ann)).toBe(false);
    expect(canStart(both)).toBe(true);
  });

  it('goes from setup to play to finished', () => {
    expect(phase(both)).toBe('setup');

    let game = start(both);
    expect(phase(game)).toBe('play');

    for (const _round of ROUNDS) {
      game = playRound(game, scores);
    }
    expect(phase(game)).toBe('finished');
  });

  it('saves each round after the last one saved', () => {
    const game = playRound(playRound(both, scores), scores);

    expect(roundsOf(game)).toEqual([
      { 12: 3, 11: 3 },
      { 12: 5, 11: 5 },
    ]);
  });

  it('corrects one score', () => {
    const game = correctScore(playRound(both, scores), 'Bob', 12, 0);

    expect(roundsOf(game)).toEqual([{ 12: 3 }, { 12: 0 }]);
  });

  it('ends when the last player leaves', () => {
    const one = leave(start(both), 'Bob');
    expect(phase(one)).toBe('play');

    expect(leave(one, 'Ann')).toEqual(empty);
  });

  it('resets to setup, keeping players without their scores', () => {
    const played = playRound(start(both), scores);

    const game = reset(played, { keepPlayers: true });

    expect(phase(game)).toBe('setup');
    expect(game.players.map(({ name }) => name)).toEqual(['Ann', 'Bob']);
    expect(roundsOf(game)).toEqual([{}, {}]);
  });

  it('resets everything', () => {
    expect(reset(start(both), { keepPlayers: false })).toEqual(empty);
  });
});
