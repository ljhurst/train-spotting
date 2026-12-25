import { expect, it, vi } from 'vitest';
import { createSelection } from '../../../site/views/state/selection.js';

it('picks one player at a time, and unpicks on a second tap', () => {
  const onChange = vi.fn();
  const selection = createSelection(onChange);

  selection.toggle('Ann');
  selection.toggle('Bob');

  expect(selection.name).toBe('Bob');

  selection.toggle('Bob');

  expect(selection.name).toBeNull();
  expect(onChange).toHaveBeenCalledTimes(3);
});

it('can be cleared', () => {
  const selection = createSelection(() => {});
  selection.toggle('Ann');

  selection.clear();

  expect(selection.name).toBeNull();
});
