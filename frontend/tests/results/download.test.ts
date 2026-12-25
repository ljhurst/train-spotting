import { expect, it } from 'vitest';
import type { Game } from '../../site/game/types.ts';
import { buildResults } from '../../site/results/download.ts';

it('lists each player with their rounds and total', () => {
  const game: Game = {
    started: true,
    startingDouble: 12,
    players: [{ name: 'Ann', color: 'red', scores: [5, 3] }],
  };

  expect(buildResults(game, 1000)).toEqual({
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
