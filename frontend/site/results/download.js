import { totalScore } from '../scores/rounds.js';

/** Saves the game's results as a JSON file. */
export function downloadResults(players) {
  const results = buildResults(players, Date.now());
  const anchor = document.getElementById('anchor-download');

  anchor.setAttribute(
    'href',
    `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(results))}`,
  );
  anchor.setAttribute('download', 'trains-results.json');
  anchor.click();
}

/** The downloaded document: each player's rounds and total. */
export function buildResults(players, downloadedAt) {
  return {
    game: { downloaded_at: downloadedAt },
    scores: players.map(({ name, color, rounds }) => ({
      player: name,
      color,
      rounds,
      total: totalScore(rounds),
    })),
  };
}
