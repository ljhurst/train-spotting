import {
  CategoryScale,
  Chart,
  type ChartConfiguration,
  type ChartDataset,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { ROUNDS, runningTotals } from '../game/rounds.ts';
import type { Player } from '../game/types.ts';
import type { TrainId } from '../trains.ts';
import { trainColor } from '../trains.ts';

Chart.register(
  CategoryScale,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

type Line = ChartDataset<'line', (number | null)[]>;

/**
 * A running-total line per player, redrawn from the players given to `show`.
 * `element` holds the drawing, to be placed wherever it should appear.
 */
export function createGraph() {
  const element = document.createElement('div');
  element.id = 'canvas-container';
  const canvas = element.appendChild(document.createElement('canvas'));
  canvas.id = 'canvas';
  const chart = new Chart(
    canvas.getContext('2d') as CanvasRenderingContext2D,
    chartConfig(),
  );
  let shown: Player[] = [];
  let highlighted: string | null = null;

  return {
    element,

    show(players: Player[]) {
      const { datasets } = chart.data;
      shown = players;
      // Reusing a player's dataset keeps a line hidden from the legend hidden.
      chart.data.datasets = players.map(({ name, color, rounds }) => {
        const dataset =
          datasets.find(({ label }) => label === name) ?? createDataset(name);
        Object.assign(dataset, lineStyle(name, color));
        dataset.data = runningTotals(rounds);
        return dataset;
      });
      chart.update();
    },

    /** Makes one player's line stand out; null treats every line alike. */
    highlight(name: string | null) {
      highlighted = name;
      this.show(shown);
    },
  };

  function lineStyle(name: string, colorName: TrainId) {
    const color = trainColor(colorName);
    const picked = shown.some((player) => player.name === highlighted);
    const faded = picked && name !== highlighted;

    return {
      backgroundColor: faded ? `${color}33` : color,
      borderColor: faded ? `${color}33` : color,
      borderWidth: picked && !faded ? 6 : 3,
    };
  }
}

function createDataset(name: string): Line {
  return {
    fill: false,
    label: name,
    // Draw straight across a round without a score.
    spanGaps: true,
    tension: 0,
    data: [],
  };
}

function chartConfig(): ChartConfiguration<'line', Line['data']> {
  return {
    type: 'line',
    data: {
      labels: ['Start', ...ROUNDS],
      datasets: [],
    },
    options: {
      maintainAspectRatio: false,
      hover: { mode: 'nearest', intersect: true },
      plugins: {
        tooltip: {
          mode: 'index',
          intersect: false,
          itemSort: (a, b) => (a.parsed.y ?? 0) - (b.parsed.y ?? 0),
        },
      },
      scales: { y: { beginAtZero: true } },
    },
  };
}
