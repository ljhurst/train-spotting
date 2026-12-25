import { beforeEach, describe, expect, it } from 'vitest';
import type { Game, Player } from '../../../site/game/types.ts';
import {
  createRoundState,
  type RoundState,
} from '../../../site/views/state/round-state.ts';

const ann: Player = { name: 'Ann', color: 'red', scores: [9] };
const bob: Player = { name: 'Bob', color: 'blue', scores: [2] };
const players = [ann, bob];
const game: Game = { started: true, startingDouble: 12, players };

let state: RoundState;
beforeEach(() => {
  state = createRoundState();
});

describe('the round in view', () => {
  it('follows the one being played unless a saved one is picked', () => {
    expect(state.index(game)).toBe(1);

    state.show(0);

    expect(state.index(game)).toBe(0);
    expect(state.value(game, 'Ann')).toBe('9');

    state.show(null);

    expect(state.index(game)).toBe(1);
  });
});

describe('typed numbers', () => {
  it('are kept while another round is in view', () => {
    state.type('Ann', '7');
    state.show(0);
    state.show(null);

    expect(state.value(game, 'Ann')).toBe('7');
  });

  it('make a round complete once every player has one', () => {
    state.type('Ann', '7');

    expect(state.isComplete(game)).toBe(false);

    state.type('Bob', '0');

    expect(state.isComplete(game)).toBe(true);
    expect(state.scores(game)).toEqual(
      new Map([
        ['Ann', 7],
        ['Bob', 0],
      ]),
    );
  });

  it('are dropped for a forgotten player', () => {
    state.type('Ann', '7');

    state.forget('Ann');

    expect(state.value(game, 'Ann')).toBe('');
  });
});

describe('row order', () => {
  const names = (rows: Player[]) => rows.map(({ name }) => name);

  it('is by seat, or by standing if asked', () => {
    expect(names(state.rows(game, { ranked: false }))).toEqual(['Ann', 'Bob']);
    expect(names(state.rows(game, { ranked: true }))).toEqual(['Bob', 'Ann']);
  });

  it('holds while a score changes in the same round', () => {
    state.rows(game, { ranked: true });
    const fixed = [{ ...ann, scores: [0] }, bob];

    expect(
      names(state.rows({ ...game, players: fixed }, { ranked: true })),
    ).toEqual(['Bob', 'Ann']);
  });
});
