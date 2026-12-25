import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { vi } from 'vitest';

const html = readFileSync(
  resolve(import.meta.dirname, '../../site/index.html'),
  'utf8',
);

/** The chart the most recently loaded page drew. */
export let chart;

class ChartStub {
  constructor(_ctx, config) {
    this.data = config.data;
    chart = this;
  }

  update() {}
}

/** Builds the page afresh, as a browser reload would: sessionStorage survives. */
export async function loadPage() {
  document.body.innerHTML = new DOMParser().parseFromString(
    html,
    'text/html',
  ).body.innerHTML;

  vi.stubGlobal('Chart', ChartStub);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({});

  vi.resetModules();
  await import('../../site/script.js');
}
