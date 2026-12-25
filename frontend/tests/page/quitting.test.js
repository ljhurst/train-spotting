// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  chartLines,
  choose,
  finishGame,
  freshPage,
  play,
  playerNames,
  quitGame,
  saveRound,
  scoreInput,
  screen,
  startGame,
  type,
} from './helpers.js';
import { loadPage } from './load-page.js';

beforeEach(freshPage);

describe('quitting', () => {
  beforeEach(() => {
    startGame('Ann', 'Bob');
    saveRound({ Ann: 5, Bob: 2 });
    type('Ann', 9);
    document.getElementById('btn-quit').click();
  });

  it('changes nothing on Cancel', () => {
    choose('quit-confirm', 'cancel');

    expect(screen()).toBe('play');
    expect(scoreInput('Ann').value).toBe('9');
  });

  it('erases scores, keeps players and returns to setup', () => {
    choose('quit-confirm', 'scores');

    expect(screen()).toBe('setup');
    expect(playerNames()).toEqual(['Ann', 'Bob']);
    expect(chartLines()).toEqual({ Ann: [0], Bob: [0] });

    play();

    expect(scoreInput('Ann').value).toBe('');
  });
});

describe('clearing everything', () => {
  beforeEach(() => {
    startGame('Ann', 'Bob');
  });

  it('removes the players when quitting, even after a reload', async () => {
    saveRound({ Ann: 5, Bob: 2 });
    document.getElementById('btn-quit').click();
    choose('quit-confirm', 'everything');
    await loadPage();

    expect(screen()).toBe('setup');
    expect(playerNames()).toEqual([]);
    expect(chartLines()).toEqual({});
  });

  it('removes the players from a finished game', () => {
    finishGame();
    document.getElementById('btn-new-game').click();
    choose('new-game-confirm', 'everything');

    expect(screen()).toBe('setup');
    expect(playerNames()).toEqual([]);
  });
});

describe('a game', () => {
  it('keeps the starting point after quitting', () => {
    startGame('Ann', 'Bob');
    saveRound({ Ann: 7, Bob: 1 });

    quitGame();

    expect(chartLines()).toEqual({ Ann: [0], Bob: [0] });

    play();
    saveRound({ Ann: 5, Bob: 2 });

    expect(chartLines()).toEqual({ Ann: [0, 5], Bob: [0, 2] });
  });
});
