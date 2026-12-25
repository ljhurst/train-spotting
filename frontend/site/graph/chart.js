import {
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { ROUNDS, runningTotals } from '../scores/rounds.js';

Chart.register(
  CategoryScale,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

const COLORS = {
  red: '#df4933',
  orange: '#ff8c00',
  yellow: '#fdd949',
  green: '#008000',
  blue: '#4169e1',
  purple: '#800080',
  brown: '#8b4513',
  pink: '#ff1493',
  // Gray, so the line shows on a light background.
  white: '#b5b5b5',
};

/** A running-total line per player, redrawn from the scores given to `show`. */
export function createGraph(canvas) {
  const chart = new Chart(canvas.getContext('2d'), chartConfig());

  return {
    show(scores) {
      const { datasets } = chart.data;
      // Reusing a player's dataset keeps a line hidden from the legend hidden.
      chart.data.datasets = Object.entries(scores).map(([name, player]) => {
        const dataset =
          datasets.find(({ label }) => label === name) ??
          createDataset(name, player.color);
        dataset.data = runningTotals(player.rounds);
        return dataset;
      });
      chart.update();
    },
  };
}

function createDataset(name, colorName) {
  const color = COLORS[colorName];

  return {
    backgroundColor: color,
    borderColor: color,
    fill: false,
    label: name,
    tension: 0,
  };
}

function chartConfig() {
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
          itemSort: (a, b) => a.parsed.y - b.parsed.y,
        },
      },
      scales: { y: { beginAtZero: true } },
    },
  };
}
