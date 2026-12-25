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
import { trainColor } from '../trains.js';

Chart.register(
  CategoryScale,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

/** A running-total line per player, redrawn from the players given to `show`. */
export function createGraph(canvas) {
  const chart = new Chart(canvas.getContext('2d'), chartConfig());

  return {
    show(players) {
      const { datasets } = chart.data;
      // Reusing a player's dataset keeps a line hidden from the legend hidden.
      chart.data.datasets = players.map(({ name, color, rounds }) => {
        const dataset =
          datasets.find(({ label }) => label === name) ??
          createDataset(name, color);
        dataset.data = runningTotals(rounds);
        return dataset;
      });
      chart.update();
    },
  };
}

function createDataset(name, colorName) {
  const color = trainColor(colorName);

  return {
    backgroundColor: color,
    borderColor: color,
    fill: false,
    label: name,
    // Draw straight across a round without a score.
    spanGaps: true,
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
