import { describe, expect, it } from 'vitest';
import {
  ROUNDS,
  runningTotals,
  savedRounds,
  totalScore,
} from '../../site/scores/rounds.js';

describe('rounds', () => {
  it('counts down from double 12 to double 0', () => {
    expect(ROUNDS).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
  });

  it('adds up scores in the order the rounds are played', () => {
    const rounds = { 10: 1, 11: 3, 12: 5 };

    expect(runningTotals(rounds)).toEqual([0, 5, 8, 9]);
  });

  it('leaves a gap for a round without a score, up to the last one', () => {
    const rounds = { 12: 5, 11: null, 9: 2, 8: Number.NaN };

    expect(runningTotals(rounds)).toEqual([0, 5, null, null, 7]);
  });

  it('starts a player with no scores at zero', () => {
    expect(runningTotals({})).toEqual([0]);
  });

  it('totals the scores, counting a cleared one as nothing', () => {
    expect(totalScore({ 12: 5, 11: null, 10: 2 })).toBe(7);
  });

  it('counts the leading rounds every player has scored', () => {
    const ann = { rounds: { 12: 5, 11: 0, 10: 2 } };
    const bob = { rounds: { 12: 1, 10: 4 } };

    expect(savedRounds([])).toBe(0);
    expect(savedRounds([ann])).toBe(3);
    expect(savedRounds([ann, bob])).toBe(1);
  });
});
