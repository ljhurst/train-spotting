// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  getGame,
  getScores,
  saveGame,
  saveScores,
} from '../../site/storage/session.js';

beforeEach(() => {
  sessionStorage.clear();
});

describe('session storage', () => {
  it('is empty before anything is saved', () => {
    expect(getScores()).toEqual({});
    expect(getGame()).toEqual({});
  });

  it('keeps the saved shape under the same keys', () => {
    const scores = { Ann: { color: 'red', rounds: { 13: 0 } } };
    const game = { startingTiles: '15' };

    saveScores(scores);
    saveGame(game);

    expect(JSON.parse(sessionStorage.getItem('scores'))).toEqual(scores);
    expect(JSON.parse(sessionStorage.getItem('game'))).toEqual(game);
    expect(getScores()).toEqual(scores);
    expect(getGame()).toEqual(game);
  });
});
