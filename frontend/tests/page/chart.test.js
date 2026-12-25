// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { addPlayer, freshPage, play, saveRound } from './helpers.js';
import { chart } from './load-page.js';

beforeEach(freshPage);

describe('a game', () => {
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
});
