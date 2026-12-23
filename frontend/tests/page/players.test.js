// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPage } from './load-page.js';

beforeEach(async () => {
  sessionStorage.clear();
  await loadPage();
});

describe('unusual names', () => {
  it.each(['With a space', 'Mary-Jane', 'O\'Brien "Bob"'])(
    'scores, restores and removes %s',
    async (name) => {
      addPlayer(name);
      enterScore(name, 12, 5);

      expect(chartLines()).toEqual({ [name]: [0, 5] });

      await loadPage();

      expect(scoreInput(name, 12).value).toBe('5');

      removePlayer(name);

      expect(playerNames()).toEqual([]);
      expect(chartLines()).toEqual({});
    },
  );

  it('keeps players with overlapping names apart', () => {
    addPlayer('Alice');
    addPlayer('Al', 'blue');
    enterScore('Al', 12, 5);
    removePlayer('Al');

    expect(playerNames()).toEqual(['Alice']);
    expect(chartLines()).toEqual({ Alice: [0] });
  });
});

describe('adding a player', () => {
  it.each(['', '   '])('rejects the empty name "%s"', (name) => {
    addPlayer(name);

    expect(playerNames()).toEqual([]);
    expect(nameInput().validationMessage).toBe('Enter a player name');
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
    expect(colorSelect().validationMessage).toBe('Pick a train color');
    expect(nameInput().value).toBe('Ann');
  });
});

describe('a game', () => {
  it('keeps the starting point on New Game', () => {
    addPlayer('Ann');
    enterScore('Ann', 12, 7);

    document.getElementById('btn-new-game').click();

    expect(chartLines()).toEqual({ Ann: [0] });

    enterScore('Ann', 12, 5);

    expect(chartLines()).toEqual({ Ann: [0, 5] });
  });

  it('restores players, scores and starting tiles on reload', async () => {
    enter(document.getElementById('input-starting-tiles'), '15');
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    enterScore('Ann', 12, 5);
    enterScore('Ann', 11, 3);

    await loadPage();

    expect(document.getElementById('input-starting-tiles').value).toBe('15');
    expect(playerNames()).toEqual(['Ann', 'Bob']);
    expect(scoreInput('Ann', 11).value).toBe('3');
    expect(chartLines()).toEqual({ Ann: [0, 5, 8], Bob: [0] });
  });

  it('forgets a removed player', async () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    removePlayer('Ann');

    await loadPage();

    expect(playerNames()).toEqual(['Bob']);
    expect(chartLines()).toEqual({ Bob: [0] });
  });

  it('downloads each player with their total', () => {
    let download;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
      function () {
        download = this.href;
      },
    );
    enter(document.getElementById('input-starting-tiles'), '15');
    addPlayer('Ann');
    enterScore('Ann', 12, 5);
    enterScore('Ann', 11, 3);

    document.getElementById('btn-download-results').click();

    const results = JSON.parse(decodeURIComponent(download.split(',')[1]));
    expect(results.game.starting_tiles).toBe(15);
    expect(results.scores).toMatchObject([
      { player: 'Ann', color: 'red', total: 8 },
    ]);
  });
});

function nameInput() {
  return document.getElementById('input-add-player');
}

function colorSelect() {
  return document.getElementById('select-player-color');
}

function addPlayer(name, color = 'red') {
  nameInput().value = name;
  colorSelect().value = color;
  document.getElementById('btn-add-player').click();
}

function playerRows() {
  return [...document.querySelectorAll('tbody tr')];
}

function playerNames() {
  return playerRows().map((row) => row.cells[0].textContent.trim());
}

function playerRow(name) {
  return playerRows()[playerNames().indexOf(name)];
}

function scoreInput(name, round) {
  return playerRow(name).querySelectorAll('input.score-input')[12 - round];
}

function enter(input, value) {
  input.value = value;
  input.dispatchEvent(new Event('change'));
}

function enterScore(name, round, score) {
  enter(scoreInput(name, round), String(score));
}

function removePlayer(name) {
  playerRow(name).querySelector('button').click();
}

function chartLines() {
  return Object.fromEntries(
    window.myLine.data.datasets.map(({ label, data }) => [label, data]),
  );
}
