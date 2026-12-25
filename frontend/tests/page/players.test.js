// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chart, loadPage, setWide } from './load-page.js';

beforeEach(async () => {
  sessionStorage.clear();
  setWide(false);
  await loadPage();
});

describe('unusual names', () => {
  it.each(['With a space', 'Mary-Jane', 'O\'Brien "Bob"'])(
    'scores, restores and removes %s',
    async (name) => {
      addPlayer(name);
      addPlayer('Bob', 'blue');
      play();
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
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
    saveRound({ Ann: 5, Bob: 2 });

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
    addPlayer('Bob', 'blue');
    play();
    saveRound({ Ann: 5, Bob: 2 });
    removeButton('Ann').click();
  });

  it('asks first', () => {
    expect(playerNames()).toEqual(['Ann', 'Bob']);
  });

  it('can be called off', () => {
    removalChoice('Ann', 'cancel').click();

    expect(playerNames()).toEqual(['Ann', 'Bob']);
    expect(removalChoice('Ann', 'remove')).toBeNull();
  });
});

describe('quitting', () => {
  beforeEach(() => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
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
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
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
    for (let round = 0; round < 13; round++) {
      saveRound({ Ann: 1, Bob: 2 });
    }
    document.getElementById('btn-new-game').click();
    choose('new-game-confirm', 'everything');

    expect(screen()).toBe('setup');
    expect(playerNames()).toEqual([]);
  });
});

describe('scoring a round', () => {
  beforeEach(() => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
  });

  it('saves only once every player has a score', () => {
    type('Ann', 5);

    expect(saveButton().disabled).toBe(true);
    expect(chartLines()).toEqual({ Ann: [0], Bob: [0] });

    type('Bob', 0);
    saveButton().click();

    expect(chartLines()).toEqual({ Ann: [0, 5], Bob: [0, 0] });
    expect(roundNumber()).toBe('Round 2 of 13');
    expect(scoreInput('Ann').value).toBe('');
  });

  it('returns to the next round on reload, without unsaved numbers', async () => {
    saveRound({ Ann: 5, Bob: 2 });
    type('Ann', 7);

    await loadPage();

    expect(roundNumber()).toBe('Round 2 of 13');
    expect(scoreInput('Ann').value).toBe('');
    expect(chartLines()).toEqual({ Ann: [0, 5], Bob: [0, 2] });
  });

  it('keeps typed numbers while looking at an earlier round', () => {
    saveRound({ Ann: 5, Bob: 2 });
    type('Ann', 7);

    document.getElementById('btn-previous-round').click();
    saveButton().click();

    expect(roundNumber()).toBe('Round 2 of 13');
    expect(scoreInput('Ann').value).toBe('7');
  });

  it('forgets what was typed for a removed player', () => {
    addPlayer('Cat', 'green');
    type('Cat', 9);

    removePlayer('Cat');
    addPlayer('Cat', 'green');

    expect(scoreInput('Cat').value).toBe('');
  });

  it('fixes an earlier round from All rounds', () => {
    saveRound({ Ann: 5, Bob: 2 });
    saveRound({ Ann: 1, Bob: 1 });

    pickRound(0);
    fix('Ann', 8);

    expect(chartLines()).toEqual({ Ann: [0, 8, 9], Bob: [0, 2, 3] });
    expect(saveButton().textContent).toBe('Back to double 10');

    saveButton().click();

    expect(roundNumber()).toBe('Round 3 of 13');
  });

  it('restores an emptied box in an earlier round', () => {
    saveRound({ Ann: 5, Bob: 2 });

    document.getElementById('btn-previous-round').click();
    fix('Ann', '');

    expect(scoreInput('Ann').value).toBe('5');
    expect(chartLines().Ann).toEqual([0, 5]);
  });

  it('scores a late joiner zero for saved rounds', () => {
    saveRound({ Ann: 5, Bob: 2 });
    type('Ann', 7);

    addPlayer('Cat', 'green');

    expect(chartLines().Cat).toEqual([0, 0]);
    expect(roundNumber()).toBe('Round 2 of 13');
    expect(scoreInput('Ann').value).toBe('7');
  });

  it('finishes the game on the thirteenth round', () => {
    for (let round = 0; round < 12; round++) {
      saveRound({ Ann: 1, Bob: 2 });
    }

    expect(saveButton().textContent).toBe('Finish game');

    saveRound({ Ann: 1, Bob: 2 });

    expect(isShown('btn-save-round')).toBe(false);
    expect(chartLines().Ann.at(-1)).toBe(13);
  });

  it('keeps only digits', () => {
    type('Ann', '-1a2');

    expect(scoreInput('Ann').value).toBe('12');
  });

  it('moves down the boxes on Enter, then to Save', () => {
    type('Ann', 5);
    type('Bob', 2);
    scoreInput('Ann').focus();

    press(scoreInput('Ann'), 'Enter');

    expect(document.activeElement).toBe(scoreInput('Bob'));

    press(scoreInput('Bob'), 'Tab');

    expect(document.activeElement).toBe(saveButton());
  });
});

describe('standings', () => {
  beforeEach(() => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
  });

  it('appear after the first round, lowest first', () => {
    expect(isShown('standings')).toBe(false);

    saveRound({ Ann: 9, Bob: 2 });
    saveRound({ Ann: 1, Bob: 3 });

    expect(standingRows()).toEqual([
      ['1', 'Bob', '+3', '5'],
      ['2', 'Ann', '+1', '10'],
    ]);
  });

  it('scroll into view after a save', () => {
    const scrolled = [];
    vi.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(
      function () {
        scrolled.push(this.id);
      },
    );

    saveRound({ Ann: 9, Bob: 2 });

    expect(scrolled).toEqual(['standings']);
  });

  it('highlight a tapped line until it is tapped again', () => {
    saveRound({ Ann: 9, Bob: 2 });
    const [ann, bob] = chart.data.datasets;

    standingRow('Ann').click();

    expect(ann.borderWidth).toBe(6);
    expect(bob.borderWidth).toBe(3);
    expect(bob.borderColor).not.toBe(ann.borderColor);
    expect(standingRow('Ann').getAttribute('aria-pressed')).toBe('true');

    standingRow('Ann').click();

    expect(ann.borderWidth).toBe(3);
    expect(bob.borderColor).toBe('#4169e1');
    expect(standingRow('Ann').getAttribute('aria-pressed')).toBe('false');
  });
});

describe('a finished game', () => {
  beforeEach(() => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
    for (let round = 0; round < 13; round++) {
      saveRound({ Ann: 1, Bob: round === 3 ? 40 : 2 });
    }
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

describe('on a wide screen', () => {
  beforeEach(() => {
    setWide(true);
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
  });

  it('sorts the scorecard by standings once a round is saved', () => {
    expect(playerOrder()).toEqual(['Ann', 'Bob']);

    saveRound({ Ann: 9, Bob: 2 });

    expect(playerOrder()).toEqual(['Bob', 'Ann']);
    expect(scorecardRow('Ann')).toEqual(['2', '+9', '9']);
    expect(document.activeElement).toBe(scoreInput('Bob'));
  });

  it('holds the order while an earlier score is fixed', () => {
    saveRound({ Ann: 9, Bob: 2 });
    document.getElementById('btn-previous-round').click();

    fix('Ann', 0);

    expect(playerOrder()).toEqual(['Bob', 'Ann']);
    expect(scorecardRow('Ann')).toEqual(['1', '+0', '0']);

    saveButton().click();

    expect(playerOrder()).toEqual(['Ann', 'Bob']);
  });

  it('highlights a line from its name', () => {
    const [ann] = chart.data.datasets;
    const name = () => document.querySelector('[data-pick="Ann"]');

    name().click();

    expect(ann.borderWidth).toBe(6);
    expect(name().getAttribute('aria-pressed')).toBe('true');

    name().click();

    expect(ann.borderWidth).toBe(3);
  });

  it('goes back to seat order, keeping typed numbers, when narrowed', () => {
    saveRound({ Ann: 9, Bob: 2 });
    type('Ann', 4);

    setWide(false);

    expect(playerOrder()).toEqual(['Ann', 'Bob']);
    expect(document.querySelector('[data-pick]')).toBeNull();
    expect(scoreInput('Ann').value).toBe('4');
  });

  it('puts the standings beside the graph once finished', () => {
    for (let round = 0; round < 13; round++) {
      saveRound({ Ann: 1, Bob: 2 });
    }

    expect(standingsComeAfterGraph()).toBe(false);
    expect(document.querySelector('[data-pick]')).toBeNull();

    setWide(false);

    expect(standingsComeAfterGraph()).toBe(true);
  });
});

describe('a game', () => {
  it('keeps the starting point after quitting', () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
    saveRound({ Ann: 7, Bob: 1 });

    quitGame();

    expect(chartLines()).toEqual({ Ann: [0], Bob: [0] });

    play();
    saveRound({ Ann: 5, Bob: 2 });

    expect(chartLines()).toEqual({ Ann: [0, 5], Bob: [0, 2] });
  });

  it('restores players and scores on reload', async () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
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

  it('keeps each line its own chart dataset as scores change', () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    const [line] = chart.data.datasets;

    play();
    saveRound({ Ann: 5, Bob: 2 });
    addPlayer('Cat', 'green');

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

  it('forgets a removed player', async () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    removePlayer('Ann');

    await loadPage();

    expect(playerNames()).toEqual(['Bob']);
    expect(chartLines()).toEqual({ Bob: [0] });
  });

  it('downloads each player with their total', () => {
    addPlayer('Ann');
    addPlayer('Bob', 'blue');
    play();
    for (let round = 0; round < 13; round++) {
      saveRound({ Ann: round === 0 ? 8 : 0, Bob: 1 });
    }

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

function playerNames() {
  const rows = document.querySelectorAll('#player-list [data-name]');
  return [...new Set([...rows].map((row) => row.dataset.name))];
}

function scoreInput(name) {
  return [...document.querySelectorAll('#round-scores input')].find(
    (input) => input.dataset.name === name,
  );
}

function type(name, score) {
  const input = scoreInput(name);
  input.value = String(score);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function fix(name, score) {
  type(name, score);
  scoreInput(name).dispatchEvent(new Event('change', { bubbles: true }));
}

function press(target, key) {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
}

function saveButton() {
  return document.getElementById('btn-save-round');
}

function saveRound(scores) {
  for (const [name, score] of Object.entries(scores)) {
    type(name, score);
  }
  saveButton().click();
}

function roundNumber() {
  return document.getElementById('round-number').textContent;
}

function sheetScores() {
  return [...document.querySelectorAll('#round-sheet tr')]
    .slice(1)
    .map((row) => [...row.querySelectorAll('td')].map((td) => td.textContent));
}

function pickRound(index) {
  document.querySelector(`#round-sheet [data-round="${index}"]`).click();
}
function removeButton(name) {
  return [...document.querySelectorAll('[data-action="remove"]')].find(
    (button) => button.dataset.name === name,
  );
}

function removalChoice(name, choice) {
  const row = [
    ...document.querySelectorAll('#player-list div[data-name]'),
  ].find((element) => element.dataset.name === name);
  return row?.querySelector(`[data-choice="${choice}"]`) ?? null;
}

function removePlayer(name) {
  removeButton(name).click();
  removalChoice(name, 'remove')?.click();
}

function play() {
  document.getElementById('btn-play').click();
}

function quitGame() {
  document.getElementById('btn-quit').click();
  choose('quit-confirm', 'scores');
}

function choose(confirmation, choice) {
  document.querySelector(`#${confirmation} [data-choice="${choice}"]`).click();
}

function screen() {
  return isShown('btn-play') ? 'setup' : 'play';
}

function isShown(id) {
  const element = document.getElementById(id);
  return element !== null && !element.closest('[hidden]');
}

function standingsComeAfterGraph() {
  const graph = document.getElementById('canvas-container');
  const standings = document.getElementById('standings');
  return Boolean(
    graph.compareDocumentPosition(standings) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
}

function chartLines() {
  return Object.fromEntries(
    chart.data.datasets.map(({ label, data }) => [label, data]),
  );
}

function text(id) {
  return document.getElementById(id).textContent;
}

function standingRow(name) {
  return [...document.querySelectorAll('#standing-rows button')].find(
    (row) => row.dataset.name === name,
  );
}

function standingRows() {
  return [...document.querySelectorAll('#standing-rows button')].map((row) =>
    [...row.querySelectorAll('span:not(.image)')].map((s) => s.textContent),
  );
}

function playerOrder() {
  return [...document.querySelectorAll('#round-scores input')].map(
    (input) => input.dataset.name,
  );
}

function scorecardRow(name) {
  const row = scoreInput(name).closest('.round-row');
  return ['.standing-rank', '.standing-last', '.standing-total'].map(
    (cell) => row.querySelector(cell).textContent,
  );
}
