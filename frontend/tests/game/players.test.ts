import { describe, expect, it } from 'vitest';
import {
  addPlayer,
  clearScores,
  getPlayerNameError,
  removePlayer,
  saveRound,
  setScore,
} from '../../site/game/players.ts';
import type { Player } from '../../site/game/types.ts';

const ann: Player = { name: 'Ann', color: 'red', rounds: { 12: 5 } };
const players: Player[] = [ann];
Object.freeze(players);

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
  it('adds a player after the others, zero for saved rounds', () => {
    expect(addPlayer(players, 'Bob', 'blue')).toEqual([
      ann,
      { name: 'Bob', color: 'blue', rounds: { 12: 0 } },
    ]);
  });

  it('saves a round for everyone', () => {
    const both = addPlayer(players, 'Bob', 'blue');
    const scores = new Map([
      ['Ann', 3],
      ['Bob', 0],
    ]);

    expect(saveRound(both, 11, scores).map((p) => p.rounds)).toEqual([
      { 12: 5, 11: 3 },
      { 12: 0, 11: 0 },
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
