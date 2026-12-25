import { describe, expect, it } from 'vitest';
import {
  canStart,
  correctScore,
  join,
  leave,
  phase,
  playRound,
  reset,
  setLength,
  start,
} from '../../site/game/game.ts';
import { doubles } from '../../site/game/rounds.ts';
import type { Game } from '../../site/game/types.ts';

const empty: Game = { started: false, startingDouble: 12, players: [] };
const ann = join(empty, 'Ann', 'red');
const both = join(ann, 'Bob', 'blue');
const scores = new Map([
  ['Ann', 3],
  ['Bob', 5],
]);
const roundsOf = (game: Game) => game.players.map(({ scores }) => scores);

describe('game', () => {
  it('needs two players to start', () => {
    expect(canStart(ann)).toBe(false);
    expect(canStart(both)).toBe(true);
  });

  it('goes from setup to play to finished', () => {
    expect(phase(both)).toBe('setup');

    let game = start(both);
    expect(phase(game)).toBe('play');

    for (const _round of doubles(12)) {
      game = playRound(game, scores);
    }
    expect(phase(game)).toBe('finished');
  });

  it('can be made half length until play starts', () => {
    const half = setLength(both, 6);

    expect(half.startingDouble).toBe(6);
    expect(setLength(start(half), 12).startingDouble).toBe(6);

    let game = start(half);
    for (const _round of doubles(6)) {
      game = playRound(game, scores);
    }
    expect(phase(game)).toBe('finished');
  });

  it('saves each round after the last one saved', () => {
    const game = playRound(playRound(both, scores), scores);

    expect(roundsOf(game)).toEqual([
      [3, 3],
      [5, 5],
    ]);
  });

  it('corrects one score', () => {
    const game = correctScore(playRound(both, scores), 'Bob', 0, 0);

    expect(roundsOf(game)).toEqual([[3], [0]]);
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
    expect(roundsOf(game)).toEqual([[], []]);
  });

  it('keeps every player with a score for each saved round', () => {
    const lengths = (game: Game) => roundsOf(game).map((s) => s.length);
    let game = playRound(playRound(start(both), scores), scores);

    game = join(game, 'Cat', 'green');
    expect(lengths(game)).toEqual([2, 2, 2]);

    game = playRound(game, new Map([...scores, ['Cat', 1]]));
    expect(lengths(game)).toEqual([3, 3, 3]);

    game = leave(correctScore(game, 'Ann', 1, 9), 'Bob');
    expect(lengths(game)).toEqual([3, 3]);

    expect(lengths(reset(game, { keepPlayers: true }))).toEqual([0, 0]);
  });

  it('resets everything', () => {
    expect(reset(start(both), { keepPlayers: false })).toEqual(empty);
  });
});
