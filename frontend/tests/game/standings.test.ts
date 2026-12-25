import { describe, expect, it } from 'vitest';
import { biggestBlowUp, standings } from '../../site/game/standings.ts';
import type { Player } from '../../site/game/types.ts';

const player = (name: string, scores: number[]): Player => ({
  name,
  color: 'red',
  scores,
});

describe('standings', () => {
  const players = [
    player('Ann', [5, 7]),
    player('Bob', [1, 2]),
    player('Cat', [12, 0]),
  ];

  it('ranks lowest first, sharing a rank on equal totals', () => {
    expect(
      standings(players).map(({ rank, name, last, total }) => [
        rank,
        name,
        last,
        total,
      ]),
    ).toEqual([
      [1, 'Bob', 2, 3],
      [2, 'Ann', 7, 12],
      [2, 'Cat', 0, 12],
    ]);
  });

  it('finds the biggest score in a single round', () => {
    expect(biggestBlowUp(players)).toEqual({
      name: 'Cat',
      round: 0,
      score: 12,
    });
  });
});
