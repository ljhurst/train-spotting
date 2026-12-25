import { describe, expect, it } from 'vitest';
import {
  addPlayer,
  clearScores,
  getPlayerNameError,
  removePlayer,
  setScore,
} from '../../site/scores/players.js';

const ann = { name: 'Ann', color: 'red', rounds: { 12: 5 } };
const players = Object.freeze([ann]);

describe('getPlayerNameError', () => {
  it.each([
    ['', 'Enter a player name'],
    ['Ann', 'That player is already in the game'],
    ['Bob', ''],
  ])('for "%s" returns "%s"', (name, error) => {
    expect(getPlayerNameError(name, players)).toBe(error);
  });
});

describe('changing the players', () => {
  it('adds a player unscored, after the others', () => {
    expect(addPlayer(players, 'Bob', 'blue')).toEqual([
      ann,
      { name: 'Bob', color: 'blue', rounds: {} },
    ]);
  });

  it('leaves a player already in the game as is', () => {
    expect(addPlayer(players, 'Ann', 'blue')).toEqual([ann]);
  });

  it('removes a player', () => {
    expect(removePlayer(players, 'Ann')).toEqual([]);
  });

  it('sets one round', () => {
    expect(setScore(players, 'Ann', 11, 3)[0].rounds).toEqual({
      12: 5,
      11: 3,
    });
    expect(ann.rounds).toEqual({ 12: 5 });
  });

  it('clears scores but keeps the players', () => {
    expect(clearScores(players)).toEqual([
      { name: 'Ann', color: 'red', rounds: {} },
    ]);
  });
});
