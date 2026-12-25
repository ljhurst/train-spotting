// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  finishGame,
  fix,
  freshPage,
  isShown,
  playerOrder,
  saveButton,
  saveRound,
  scorecardRow,
  scoreInput,
  standingRow,
  standingRows,
  standingsComeAfterGraph,
  startGame,
  type,
} from './helpers.js';
import { chart, setWide } from './load-page.js';

beforeEach(freshPage);

describe('standings', () => {
  beforeEach(() => {
    startGame('Ann', 'Bob');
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

describe('on a wide screen', () => {
  beforeEach(() => {
    setWide(true);
    startGame('Ann', 'Bob');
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
    finishGame();

    expect(standingsComeAfterGraph()).toBe(false);
    expect(document.querySelector('[data-pick]')).toBeNull();

    setWide(false);

    expect(standingsComeAfterGraph()).toBe(true);
  });
});
