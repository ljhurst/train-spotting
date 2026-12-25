// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  addPlayer,
  byId,
  chartLines,
  choose,
  freshPage,
  isShown,
  play,
  roundNumber,
  saveButton,
  saveRound,
  sheetScores,
  text,
} from './helpers.ts';
import { chart, loadPage } from './load-page.ts';

beforeEach(async () => {
  await freshPage();
  addPlayer('Ann', 'red');
  addPlayer('Bob', 'blue');
});

function pick(double: number) {
  document
    .querySelector<HTMLButtonElement>(`[data-double="${double}"]`)
    ?.click();
}

function picked() {
  return document.querySelector<HTMLElement>('[data-double][aria-pressed=true]')
    ?.dataset.double;
}

function playHalf() {
  pick(6);
  play();
  for (let round = 0; round < 7; round++) {
    saveRound({ Ann: 1, Bob: 2 });
  }
}

describe('game length', () => {
  it('is full unless half is picked, and can be changed back', () => {
    expect(picked()).toBe('12');

    pick(6);

    expect(picked()).toBe('6');
    expect(chart.data.labels).toEqual(['Start', 6, 5, 4, 3, 2, 1, 0]);

    pick(12);
    play();

    expect(roundNumber()).toBe('Round 1 of 13');
  });

  it('survives a reload', async () => {
    pick(6);

    await loadPage();

    expect(picked()).toBe('6');
  });
});

describe('a half game', () => {
  it('starts on double 6', () => {
    pick(6);
    play();

    expect(roundNumber()).toBe('Round 1 of 7');
    expect(byId<HTMLImageElement>('round-tile').alt).toBe('double 6');
  });

  it('finishes after double 0', () => {
    pick(6);
    play();
    for (let round = 0; round < 6; round++) {
      saveRound({ Ann: 1, Bob: 2 });
    }

    expect(saveButton().textContent).toBe('Finish game');

    saveRound({ Ann: 1, Bob: 2 });

    expect(isShown('winner')).toBe(true);
    expect(text('winner-total')).toBe('7 points');
    expect(sheetScores()).toHaveLength(7);
    expect(chartLines().Bob).toEqual([0, 2, 4, 6, 8, 10, 12, 14]);
  });

  it('keeps its length when only the scores are cleared', () => {
    playHalf();

    byId('btn-new-game').click();
    choose('new-game-confirm', 'scores');

    expect(picked()).toBe('6');
  });

  it('goes back to full when everything is cleared', () => {
    playHalf();

    byId('btn-new-game').click();
    choose('new-game-confirm', 'everything');

    expect(picked()).toBe('12');
  });
});
