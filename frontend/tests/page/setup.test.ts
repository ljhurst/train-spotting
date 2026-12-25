// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  addPlayer,
  freshPage,
  nameInput,
  play,
  playerNames,
  removePlayer,
  saveRound,
  screen,
  startGame,
  trainRadios,
} from './helpers.ts';
import { loadPage } from './load-page.ts';

beforeEach(freshPage);

describe('adding a player', () => {
  it.each(['', '   '])('rejects the empty name "%s"', (name) => {
    addPlayer(name);

    expect(playerNames()).toEqual([]);
    expect(nameInput().validationMessage).toBe('Enter a player name');
  });

  it('returns to the name box for the next player', () => {
    addPlayer('Ann');

    expect(document.activeElement).toBe(nameInput());
  });

  it('rejects a name already in the game', () => {
    addPlayer('Ann');
    addPlayer('Ann', 'blue');

    expect(playerNames()).toEqual(['Ann']);
    expect(nameInput().validationMessage).toBe(
      'That player is already in the game',
    );
  });

  it('rejects a missing train color', () => {
    addPlayer('Ann', '');

    expect(playerNames()).toEqual([]);
    expect(trainRadios()[0].validationMessage).toBe('Pick a train color');
    expect(nameInput().value).toBe('Ann');
  });
});

describe('setting up', () => {
  it('needs two players to start', () => {
    addPlayer('Ann');
    play();

    expect(screen()).toBe('setup');

    addPlayer('Bob', 'blue');
    play();

    expect(screen()).toBe('play');
  });

  it('stays in play through scoring and a reload', async () => {
    startGame('Ann', 'Bob');
    saveRound({ Ann: 5, Bob: 2 });

    await loadPage();

    expect(screen()).toBe('play');
  });

  it('returns to setup once the last player is removed', () => {
    startGame('Ann', 'Bob');
    removePlayer('Ann');
    removePlayer('Bob');

    expect(screen()).toBe('setup');
  });

  it('disables a taken train until its player is removed', () => {
    const red = () => trainRadios()[0];
    addPlayer('Ann', 'red');

    expect(red().disabled).toBe(true);

    removePlayer('Ann');

    expect(red().disabled).toBe(false);
  });
});
