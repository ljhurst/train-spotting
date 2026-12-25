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
import { newGame } from '../game/game.ts';
import { doubles, runningTotals } from '../game/rounds.ts';
import type { Game } from '../game/types.ts';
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

type Line = ChartDataset<'line', number[]>;

/**
 * A running-total line per player, redrawn from the game given to `show`.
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
  let shown = newGame();
  let highlighted: string | null = null;

  return {
    element,

    show(game: Game) {
      const { datasets } = chart.data;
      shown = game;
      chart.data.labels = ['Start', ...doubles(game.startingDouble)];
      // Reusing a player's dataset keeps a line hidden from the legend hidden.
      chart.data.datasets = game.players.map(({ name, color, scores }) => {
        const dataset =
          datasets.find(({ label }) => label === name) ?? createDataset(name);
        Object.assign(dataset, lineStyle(name, color));
        dataset.data = runningTotals(scores);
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
    const picked = shown.players.some((player) => player.name === highlighted);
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
    tension: 0,
    data: [],
  };
}

function chartConfig(): ChartConfiguration<'line', Line['data']> {
  return {
    type: 'line',
    data: {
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
