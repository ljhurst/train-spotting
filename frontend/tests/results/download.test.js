import { expect, it } from 'vitest';
import { buildResults } from '../../site/results/download.js';

it('lists each player with their rounds and total', () => {
  const scores = { Ann: { color: 'red', rounds: { 13: 0, 12: 5, 11: 3 } } };

  expect(buildResults(scores, 1000)).toEqual({
    game: { downloaded_at: 1000 },
    scores: [
      {
        player: 'Ann',
        color: 'red',
        rounds: { 13: 0, 12: 5, 11: 3 },
        total: 8,
      },
    ],
  });
});
