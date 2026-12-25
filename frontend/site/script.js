import { version } from '../package.json';
import { createGraph } from './graph/chart.js';
import { downloadResults } from './results/download.js';
import {
  addPlayer,
  clearScores,
  removePlayer,
  setScore,
} from './scores/players.js';
import { getGame, saveGame } from './storage/session.js';
import { createAddPlayerForm } from './views/add-player-form.js';
import { createScoreTable } from './views/score-table.js';

document.getElementById('app-version').textContent = `v${version}`;

const graph = createGraph(document.getElementById('canvas'));

const table = createScoreTable(document.querySelector('tbody'), {
  onScore: (name, round, score) =>
    commit(setScore(getPlayers(), name, round, score)),
  onRemove: (name) => commit(removePlayer(getPlayers(), name)),
});

createAddPlayerForm({
  getPlayers,
  onAdd: (name, color) => {
    const players = addPlayer(getPlayers(), name, color);
    commit(players);
    table.add(players.at(-1));
  },
});

document.getElementById('btn-new-game').addEventListener('click', () => {
  commit(clearScores(getPlayers()));
  table.clear();
});

document
  .getElementById('btn-download-results')
  .addEventListener('click', () => downloadResults(getPlayers()));

for (const player of getPlayers()) {
  table.add(player);
}
graph.show(getPlayers());

function getPlayers() {
  return getGame().players;
}

function commit(players) {
  saveGame({ players });
  graph.show(players);
}
