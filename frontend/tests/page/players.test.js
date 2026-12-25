// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chart, loadPage } from './load-page.js';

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
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
    enterScore('Ann', 12, 5);

    await loadPage();

    expect(screen()).toBe('play');
  });

  it('returns to setup once the last player is removed', () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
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

describe('removing a player with scores', () => {
  beforeEach(() => {
    addPlayer('Ann');
    enterScore('Ann', 12, 5);
    listButton('remove', 'Ann').click();
  });

  it('asks first', () => {
    expect(playerNames()).toEqual(['Ann']);
  });

  it('can be called off', () => {
    listButton('keep', 'Ann').click();

    expect(playerNames()).toEqual(['Ann']);
    expect(listButton('confirm', 'Ann')).toBeUndefined();
  });
});

describe('quitting', () => {
  beforeEach(() => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
    enterScore('Ann', 12, 5);
    document.getElementById('btn-quit').click();
  });

  it('changes nothing on Keep playing', () => {
    document.getElementById('btn-keep-playing').click();

    expect(screen()).toBe('play');
    expect(scoreInput('Ann', 12).value).toBe('5');
  });

  it('erases scores, keeps players and returns to setup', () => {
    document.getElementById('btn-erase').click();

    expect(screen()).toBe('setup');
    expect(playerNames()).toEqual(['Ann', 'Bob']);
    expect(chartLines()).toEqual({ Ann: [0], Bob: [0] });
  });
});

describe('a game', () => {
  it('keeps the starting point after quitting', () => {
    addPlayer('Ann');
    enterScore('Ann', 12, 7);

    quitGame();

    expect(chartLines()).toEqual({ Ann: [0] });

    enterScore('Ann', 12, 5);

    expect(chartLines()).toEqual({ Ann: [0, 5] });
  });

  it('restores players and scores on reload', async () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    enterScore('Ann', 12, 5);
    enterScore('Ann', 11, 3);

    await loadPage();

    expect(playerNames()).toEqual(['Ann', 'Bob']);
    expect(scoreInput('Ann', 11).value).toBe('3');
    expect(chartLines()).toEqual({ Ann: [0, 5, 8], Bob: [0] });
  });

  it('restores a cleared score as an empty box', async () => {
    addPlayer('Ann');
    enterScore('Ann', 12, 5);
    enterScore('Ann', 12, '');

    await loadPage();

    expect(scoreInput('Ann', 12).value).toBe('');
    expect(chartLines()).toEqual({ Ann: [0] });
  });

  it('tabs through every player before the next round', () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    addPlayer('Cat', 'green');
    removePlayer('Cat');

    const order = [
      scoreInput('Ann', 12),
      scoreInput('Bob', 12),
      scoreInput('Ann', 11),
      scoreInput('Bob', 11),
    ].map((input) => input.tabIndex);

    expect(order).toEqual([10, 11, 12, 13]);
  });

  it('keeps each line its own chart dataset as scores change', () => {
    addPlayer('Ann');
    const [line] = chart.data.datasets;

    enterScore('Ann', 12, 5);
    addPlayer('Bob', 'blue');

    expect(chart.data.datasets[0]).toBe(line);
  });

  it('draws the white train in gray', () => {
    addPlayer('Ann', 'white');

    expect(chart.data.datasets[0].borderColor).toBe('#b5b5b5');
  });

  it('keeps players in the order added', async () => {
    addPlayer('Ann');
    addPlayer('2', 'blue');

    await loadPage();

    expect(playerNames()).toEqual(['Ann', '2']);
  });

  it('plots a score under its own round', () => {
    addPlayer('Ann');
    enterScore('Ann', 10, 8);

    expect(chartLines()).toEqual({ Ann: [0, null, null, 8] });
    expect(chart.data.datasets[0].spanGaps).toBe(true);
  });

  it('keeps the total past a cleared score', () => {
    addPlayer('Ann');
    enterScore('Ann', 12, 5);
    enterScore('Ann', 11, 3);
    enterScore('Ann', 10, 2);
    enterScore('Ann', 11, '');

    expect(chartLines()).toEqual({ Ann: [0, 5, null, 7] });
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
    addPlayer('Ann');
    enterScore('Ann', 12, 5);
    enterScore('Ann', 11, 3);

    document.getElementById('btn-download-results').click();

    const results = JSON.parse(decodeURIComponent(download.split(',')[1]));
    expect(results.game).toEqual({ downloaded_at: expect.any(Number) });
    expect(results.scores).toMatchObject([
      { player: 'Ann', color: 'red', total: 8 },
    ]);
  });
});

function nameInput() {
  return document.getElementById('input-add-player');
}

function trainRadios() {
  return [...document.querySelectorAll('input[name="train"]')];
}

function addPlayer(name, color = 'red') {
  nameInput().value = name;
  for (const radio of trainRadios()) {
    radio.checked = radio.value === color;
  }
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

function listButton(action, name) {
  return [...document.querySelectorAll(`[data-action="${action}"]`)].find(
    (button) => button.dataset.name === name,
  );
}

function removePlayer(name) {
  listButton('remove', name).click();
  listButton('confirm', name)?.click();
}

function play() {
  document.getElementById('btn-play').click();
}

function quitGame() {
  document.getElementById('btn-quit').click();
  document.getElementById('btn-erase').click();
}

function screen() {
  return document.getElementById('play-screen').hidden ? 'setup' : 'play';
}

function chartLines() {
  return Object.fromEntries(
    chart.data.datasets.map(({ label, data }) => [label, data]),
  );
}
