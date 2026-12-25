// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { getScores, saveScores } from '../../site/storage/session.js';

beforeEach(() => {
  sessionStorage.clear();
});

describe('session storage', () => {
  it('is empty before anything is saved', () => {
    expect(getScores()).toEqual({});
  });

  it('keeps the saved shape under the same key', () => {
    const scores = { Ann: { color: 'red', rounds: { 13: 0 } } };

    saveScores(scores);

    expect(JSON.parse(sessionStorage.getItem('scores'))).toEqual(scores);
    expect(getScores()).toEqual(scores);
  });
});
