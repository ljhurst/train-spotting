// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  addPlayer,
  chartLines,
  freshPage,
  play,
  playerNames,
  removalChoice,
  removeButton,
  removePlayer,
  saveRound,
  sheetScores,
  startGame,
} from './helpers.ts';
import { loadPage } from './load-page.ts';

beforeEach(freshPage);

describe('unusual names', () => {
  it.each(['With a space', 'Mary-Jane', 'O\'Brien "Bob"'])(
    'scores, restores and removes %s',
    async (name) => {
      startGame(name, 'Bob');
      saveRound({ [name]: 5, Bob: 1 });

      expect(chartLines()).toEqual({ [name]: [0, 5], Bob: [0, 1] });

      await loadPage();

      expect(sheetScores()).toEqual([['5', '1']]);

      removePlayer(name);

      expect(playerNames()).toEqual(['Bob']);
      expect(chartLines()).toEqual({ Bob: [0, 1] });
    },
  );

  it('keeps players with overlapping names apart', () => {
    addPlayer('Alice');
    addPlayer('Al', 'blue');
    play();
    saveRound({ Alice: 1, Al: 5 });
    removePlayer('Al');

    expect(playerNames()).toEqual(['Alice']);
    expect(chartLines()).toEqual({ Alice: [0, 1] });
  });
});

describe('removing a player with scores', () => {
  beforeEach(() => {
    startGame('Ann', 'Bob');
    saveRound({ Ann: 5, Bob: 2 });
    removeButton('Ann').click();
  });

  it('asks first', () => {
    expect(playerNames()).toEqual(['Ann', 'Bob']);
  });

  it('can be called off', () => {
    removalChoice('Ann', 'cancel')?.click();

    expect(playerNames()).toEqual(['Ann', 'Bob']);
    expect(removalChoice('Ann', 'remove')).toBeNull();
  });
});

describe('a game', () => {
  it('restores players and scores on reload', async () => {
    startGame('Ann', 'Bob');
    saveRound({ Ann: 5, Bob: 0 });
    saveRound({ Ann: 3, Bob: 1 });

    await loadPage();

    expect(playerNames()).toEqual(['Ann', 'Bob']);
    expect(sheetScores()).toEqual([
      ['5', '0'],
      ['3', '1'],
    ]);
    expect(chartLines()).toEqual({ Ann: [0, 5, 8], Bob: [0, 0, 1] });
  });

  it('keeps players in the order added', async () => {
    addPlayer('Ann');
    addPlayer('2', 'blue');

    await loadPage();

    expect(playerNames()).toEqual(['Ann', '2']);
  });

  it('forgets a removed player', async () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    removePlayer('Ann');

    await loadPage();

    expect(playerNames()).toEqual(['Bob']);
    expect(chartLines()).toEqual({ Bob: [0] });
  });
});
