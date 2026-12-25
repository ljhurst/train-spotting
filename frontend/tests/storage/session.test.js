// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { getGame, saveGame } from '../../site/storage/session.js';

beforeEach(() => {
  sessionStorage.clear();
});

describe('session storage', () => {
  it('has no players before anything is saved', () => {
    expect(getGame()).toEqual({ players: [] });
  });

  it('keeps the saved shape under one key', () => {
    const game = {
      players: [{ name: 'Ann', color: 'red', rounds: { 12: 5 } }],
    };

    saveGame(game);

    expect(JSON.parse(sessionStorage.getItem('game'))).toEqual(game);
    expect(getGame()).toEqual(game);
  });
});
