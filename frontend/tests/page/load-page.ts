import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Chart } from 'chart.js';
import { vi } from 'vitest';

const html = readFileSync(
  resolve(import.meta.dirname, '../../site/index.html'),
  'utf8',
);

/** The chart the most recently loaded page drew. */
export let chart: Chart<'line'>;

class ChartStub {
  data: unknown;

  constructor(_ctx: unknown, config: { data: unknown }) {
    this.data = config.data;
    chart = this as unknown as Chart<'line'>;
  }

  static register() {}

  update() {}
}

let wide = false;
let breakpointListeners: (() => void)[] = [];

/** Resizes across the desktop breakpoint, or sets the width for the next load. */
export function setWide(matches: boolean) {
  wide = matches;
  for (const listener of breakpointListeners) {
    listener();
  }
}

/** Builds the page afresh, as a browser reload would: sessionStorage survives. */
export async function loadPage() {
  document.body.innerHTML = new DOMParser().parseFromString(
    html,
    'text/html',
  ).body.innerHTML;

  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    {} as CanvasRenderingContext2D,
  );

  vi.stubGlobal('scrollTo', () => {});
  breakpointListeners = [];
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return wide;
    },
    addEventListener: (_type: string, listener: () => void) =>
      breakpointListeners.push(listener),
  }));
  HTMLElement.prototype.scrollIntoView = () => {};

  vi.resetModules();
  vi.doMock('chart.js', () => ({
    Chart: ChartStub,
    CategoryScale: {},
    Legend: {},
    LinearScale: {},
    LineController: {},
    LineElement: {},
    PointElement: {},
    Tooltip: {},
  }));
  await import('../../site/script.ts');
}
