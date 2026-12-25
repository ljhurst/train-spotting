import { describe, expect, it } from 'vitest';
import {
  addPlayer,
  clearScores,
  getPlayerNameError,
  removePlayer,
  setScore,
} from '../../site/scores/players.js';

describe('getPlayerNameError', () => {
  const scores = { Ann: {} };

  it.each([
    ['', 'Enter a player name'],
    ['Ann', 'That player is already in the game'],
    ['Bob', ''],
    ['constructor', ''],
  ])('for "%s" returns "%s"', (name, error) => {
    expect(getPlayerNameError(name, scores)).toBe(error);
  });
});

describe('changing the players', () => {
  const ann = { color: 'red', rounds: { 13: 0, 12: 5 } };
  const scores = Object.freeze({ Ann: ann });

  it('adds a player unscored', () => {
    expect(addPlayer(scores, 'Bob', 'blue')).toEqual({
      Ann: ann,
      Bob: { color: 'blue', rounds: { 13: 0 } },
    });
  });

  it('leaves a player already in the game as is', () => {
    expect(addPlayer(scores, 'Ann', 'blue')).toEqual({ Ann: ann });
  });

  it('removes a player', () => {
    expect(removePlayer(scores, 'Ann')).toEqual({});
  });

  it('sets one round', () => {
    expect(setScore(scores, 'Ann', 11, 3).Ann.rounds).toEqual({
      13: 0,
      12: 5,
      11: 3,
    });
    expect(ann.rounds).toEqual({ 13: 0, 12: 5 });
  });

  it('clears scores but keeps the players', () => {
    expect(clearScores(scores)).toEqual({
      Ann: { color: 'red', rounds: { 13: 0 } },
    });
  });
});
