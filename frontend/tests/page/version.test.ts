// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { version } from '../../package.json';
import { loadPage } from './load-page.ts';

it('shows the package version in the footer', async () => {
  await loadPage();

  expect(document.getElementById('app-version')?.textContent).toBe(
    `v${version}`,
  );
});
