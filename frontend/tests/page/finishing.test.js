// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  chartLines,
  choose,
  finishGame,
  fix,
  freshPage,
  isShown,
  pickRound,
  play,
  roundNumber,
  screen,
  startGame,
  text,
} from './helpers.js';
import { loadPage } from './load-page.js';

beforeEach(freshPage);

describe('a finished game', () => {
  beforeEach(() => {
    startGame('Ann', 'Bob');
    finishGame((round) => ({ Ann: 1, Bob: round === 3 ? 40 : 2 }));
  });

  it('names the winner and the biggest blow-up, even after a reload', async () => {
    await loadPage();

    expect(text('winner-name')).toBe('Ann wins');
    expect(text('winner-total')).toBe('13 points');
    expect(text('blow-up')).toBe('Biggest blow-up: Bob, +40 on double 9');
    expect(isShown('game-options')).toBe(false);
  });

  it('updates the winner when a score is fixed, and can tie', () => {
    pickRound(0);

    expect(document.getElementById('fix-score').open).toBe(true);

    fix('Ann', 52);

    expect(text('winner-name')).toBe('Ann and Bob tie');

    fix('Ann', 60);

    expect(text('winner-name')).toBe('Bob wins');
  });

  it('keeps the results when a new game is called off', () => {
    document.getElementById('btn-new-game').click();
    choose('new-game-confirm', 'cancel');

    expect(isShown('final-actions')).toBe(true);
    expect(text('winner-name')).toBe('Ann wins');
  });

  it('erases the scores and keeps the players for a new game', () => {
    document.getElementById('btn-new-game').click();
    choose('new-game-confirm', 'scores');

    expect(screen()).toBe('setup');
    expect(chartLines()).toEqual({ Ann: [0], Bob: [0] });

    play();

    expect(roundNumber()).toBe('Round 1 of 13');
    expect(isShown('winner')).toBe(false);
    expect(isShown('final-bar')).toBe(false);
    expect(isShown('game-options')).toBe(true);
  });
});

describe('a game', () => {
  it('downloads each player with their total', () => {
    startGame('Ann', 'Bob');
    finishGame((round) => ({ Ann: round === 0 ? 8 : 0, Bob: 1 }));

    const link = document.getElementById('btn-download-results');
    link.click();

    const results = JSON.parse(decodeURIComponent(link.href.split(',')[1]));
    expect(link.download).toBe('trains-results.json');
    expect(results.game).toEqual({ downloaded_at: expect.any(Number) });
    expect(results.scores).toMatchObject([
      { player: 'Ann', color: 'red', total: 8 },
      { player: 'Bob', color: 'blue', total: 13 },
    ]);
  });
});
