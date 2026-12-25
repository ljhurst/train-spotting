import { totalScore } from '../scores/rounds.js';

/** Saves the game's results as a JSON file. */
export function downloadResults(scores) {
  const results = buildResults(scores, Date.now());
  const anchor = document.getElementById('anchor-download');

  anchor.setAttribute(
    'href',
    `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(results))}`,
  );
  anchor.setAttribute('download', 'trains-results.json');
  anchor.click();
}

/** The downloaded document: each player's rounds and total. */
export function buildResults(scores, downloadedAt) {
  return {
    game: { downloaded_at: downloadedAt },
    scores: Object.entries(scores).map(([player, { color, rounds }]) => ({
      player,
      color,
      rounds,
      total: totalScore(rounds),
    })),
  };
}
