// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import type { Game } from '../../site/game/types.ts';
import { getGame, saveGame } from '../../site/storage/session.ts';

beforeEach(() => {
  sessionStorage.clear();
});

describe('session storage', () => {
  it('is an unstarted, empty game before anything is saved', () => {
    expect(getGame()).toEqual({ started: false, players: [] });
  });

  it('keeps the saved shape under one key', () => {
    const game: Game = {
      started: true,
      players: [{ name: 'Ann', color: 'red', rounds: { 12: 5 } }],
    };

    saveGame(game);

    expect(JSON.parse(sessionStorage.getItem('game') as string)).toEqual(game);
    expect(getGame()).toEqual(game);
  });
});
