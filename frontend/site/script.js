import { version } from '../package.json';
import { createGraph } from './graph/chart.js';
import { downloadResults } from './results/download.js';
import {
  addPlayer,
  clearScores,
  removePlayer,
  setScore,
} from './scores/players.js';
import { getScores, saveScores } from './storage/session.js';
import { createAddPlayerForm } from './views/add-player-form.js';
import { createScoreTable } from './views/score-table.js';

document.getElementById('app-version').textContent = `v${version}`;

const graph = createGraph(document.getElementById('canvas'));

const table = createScoreTable(document.querySelector('tbody'), {
  onScore: (name, round, score) =>
    commit(setScore(getScores(), name, round, score)),
  onRemove: (name) => commit(removePlayer(getScores(), name)),
});

createAddPlayerForm({
  getScores,
  onAdd: (name, color) => {
    const scores = addPlayer(getScores(), name, color);
    commit(scores);
    table.add(name, scores[name]);
  },
});

document.getElementById('btn-new-game').addEventListener('click', () => {
  commit(clearScores(getScores()));
  table.clear();
});

document
  .getElementById('btn-download-results')
  .addEventListener('click', () => downloadResults(getScores()));

const savedScores = getScores();
for (const [name, player] of Object.entries(savedScores)) {
  table.add(name, player);
}
graph.show(savedScores);

function commit(scores) {
  saveScores(scores);
  graph.show(scores);
}
