import { describe, expect, it } from 'vitest';
import {
  doubles,
  runningTotals,
  savedRounds,
  totalScore,
} from '../../site/game/rounds.ts';
import type { Player } from '../../site/game/types.ts';

describe('rounds', () => {
  it('counts down from the starting double to double 0', () => {
    expect(doubles(12)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
    expect(doubles(6)).toEqual([6, 5, 4, 3, 2, 1, 0]);
  });

  it('adds up scores round by round, from zero', () => {
    expect(runningTotals([5, 3, 1])).toEqual([0, 5, 8, 9]);
    expect(runningTotals([])).toEqual([0]);
  });

  it('totals the scores', () => {
    expect(totalScore([5, 0, 2])).toBe(7);
  });

  it('counts the rounds saved', () => {
    const ann: Player = { name: 'Ann', color: 'red', scores: [5, 0, 2] };

    expect(savedRounds([])).toBe(0);
    expect(savedRounds([ann])).toBe(3);
  });
});
