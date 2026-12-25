import { expect, it } from 'vitest';
import type { Player } from '../../site/game/types.ts';
import { buildResults } from '../../site/results/download.ts';

it('lists each player with their rounds and total', () => {
  const players: Player[] = [
    { name: 'Ann', color: 'red', rounds: { 12: 5, 11: 3 } },
  ];

  expect(buildResults(players, 1000)).toEqual({
    game: { downloaded_at: 1000 },
    scores: [
      {
        player: 'Ann',
        color: 'red',
        rounds: { 12: 5, 11: 3 },
        total: 8,
      },
    ],
  });
});
