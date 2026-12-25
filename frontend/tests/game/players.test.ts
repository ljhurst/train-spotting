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

const ann: Player = { name: 'Ann', color: 'red', scores: [5] };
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
      { name: 'Bob', color: 'blue', scores: [0] },
    ]);
  });

  it('saves a round for everyone', () => {
    const both = addPlayer(players, 'Bob', 'blue');
    const scores = new Map([
      ['Ann', 3],
      ['Bob', 0],
    ]);

    expect(saveRound(both, scores).map((p) => p.scores)).toEqual([
      [5, 3],
      [0, 0],
    ]);
  });

  it('leaves a player already in the game as is', () => {
    expect(addPlayer(players, 'Ann', 'blue')).toEqual([ann]);
  });

  it('removes a player', () => {
    expect(removePlayer(players, 'Ann')).toEqual([]);
  });

  it('changes a saved score', () => {
    expect(setScore(players, 'Ann', 0, 3)[0].scores).toEqual([3]);
    expect(ann.scores).toEqual([5]);
  });

  it('cannot score a round not yet saved', () => {
    expect(() => setScore(players, 'Ann', 1, 3)).toThrow(RangeError);
  });

  it('clears scores but keeps the players', () => {
    expect(clearScores(players)).toEqual([
      { name: 'Ann', color: 'red', scores: [] },
    ]);
  });
});
