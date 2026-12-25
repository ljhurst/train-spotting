import { beforeEach, describe, expect, it } from 'vitest';
import type { Player } from '../../../site/game/types.ts';
import {
  createRoundState,
  type RoundState,
} from '../../../site/views/state/round-state.ts';

const ann: Player = { name: 'Ann', color: 'red', rounds: { 12: 9 } };
const bob: Player = { name: 'Bob', color: 'blue', rounds: { 12: 2 } };
const players = [ann, bob];

let state: RoundState;
beforeEach(() => {
  state = createRoundState();
});

describe('the round in view', () => {
  it('follows the one being played unless a saved one is picked', () => {
    expect(state.index(players)).toBe(1);

    state.show(0);

    expect(state.index(players)).toBe(0);
    expect(state.value(players, 'Ann')).toBe('9');

    state.show(null);

    expect(state.index(players)).toBe(1);
  });
});

describe('typed numbers', () => {
  it('are kept while another round is in view', () => {
    state.type('Ann', '7');
    state.show(0);
    state.show(null);

    expect(state.value(players, 'Ann')).toBe('7');
  });

  it('make a round complete once every player has one', () => {
    state.type('Ann', '7');

    expect(state.isComplete(players)).toBe(false);

    state.type('Bob', '0');

    expect(state.isComplete(players)).toBe(true);
    expect(state.scores(players)).toEqual(
      new Map([
        ['Ann', 7],
        ['Bob', 0],
      ]),
    );
  });

  it('are dropped for a forgotten player', () => {
    state.type('Ann', '7');

    state.forget('Ann');

    expect(state.value(players, 'Ann')).toBe('');
  });
});

describe('row order', () => {
  const names = (rows: Player[]) => rows.map(({ name }) => name);

  it('is by seat, or by standing if asked', () => {
    expect(names(state.rows(players, { ranked: false }))).toEqual([
      'Ann',
      'Bob',
    ]);
    expect(names(state.rows(players, { ranked: true }))).toEqual([
      'Bob',
      'Ann',
    ]);
  });

  it('holds while a score changes in the same round', () => {
    state.rows(players, { ranked: true });
    const fixed = [{ ...ann, rounds: { 12: 0 } }, bob];

    expect(names(state.rows(fixed, { ranked: true }))).toEqual(['Bob', 'Ann']);
  });
});
