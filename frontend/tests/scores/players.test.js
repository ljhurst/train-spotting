import { describe, expect, it } from 'vitest';
import { getPlayerNameError } from '../../site/scores/players.js';

describe('getPlayerNameError', () => {
  const scores = { Ann: {} };

  it.each([
    ['', 'Enter a player name'],
    ['Ann', 'That player is already in the game'],
    ['Bob', ''],
    ['constructor', ''],
  ])('for "%s" returns "%s"', (name, error) => {
    expect(getPlayerNameError(name, scores)).toBe(error);
  });
});
