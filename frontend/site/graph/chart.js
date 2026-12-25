/* globals Chart */

import { ROUNDS, runningTotals } from '../scores/rounds.js';

const COLORS = {
  red: '#df4933',
  orange: '#ff8c00',
  yellow: '#fdd949',
  green: '#008000',
  blue: '#4169e1',
  purple: '#800080',
  brown: '#8b4513',
  pink: '#ff1493',
  white: '#ffffff',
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
    lineTension: 0,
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
      responsive: true,
      tooltips: {
        mode: 'index',
        intersect: false,
        itemSort: (a, b) => (a.yLabel < b.yLabel ? -1 : 1),
      },
      hover: {
        mode: 'nearest',
        intersect: true,
      },
      scales: {
        xAxes: [{ display: true }],
        yAxes: [{ display: true, ticks: { beginAtZero: true } }],
      },
    },
  };
}
