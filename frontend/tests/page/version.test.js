import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

const read = (path) =>
  readFileSync(resolve(import.meta.dirname, '../..', path), 'utf8');

const { version } = JSON.parse(read('package.json'));
const html = read('site/index.html');

it('shows the package version in the footer', () => {
  expect(html).toContain(`id="app-version">v${version}<`);
});

it('fetches the stylesheet for this version', () => {
  expect(html).toContain(`href="style.css?v=${version}"`);
});
