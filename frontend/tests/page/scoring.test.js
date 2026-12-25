// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  addPlayer,
  chartLines,
  fix,
  freshPage,
  isShown,
  pickRound,
  press,
  removePlayer,
  roundNumber,
  saveButton,
  saveRound,
  scoreInput,
  startGame,
  type,
} from './helpers.js';
import { loadPage } from './load-page.js';

beforeEach(freshPage);

describe('scoring a round', () => {
  beforeEach(() => {
    startGame('Ann', 'Bob');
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
