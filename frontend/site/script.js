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
import { createGameOptions } from './views/game-options.js';
import { createPlayerList } from './views/player-list.js';
import { createScoreTable } from './views/score-table.js';
import { showScreen } from './views/screens.js';

document.getElementById('app-version').textContent = `v${version}`;

const graph = createGraph(document.getElementById('canvas'));

const table = createScoreTable(document.querySelector('tbody'), {
  onScore: (name, round, score) =>
    commit({ players: setScore(getPlayers(), name, round, score) }),
});

const form = createAddPlayerForm({
  getPlayers,
  onAdd: (name, color) => {
    const players = addPlayer(getPlayers(), name, color);
    table.add(players.at(-1));
    commit({ players });
  },
});

const list = createPlayerList({
  onRemove: (name) => {
    table.remove(name);
    commit({ players: removePlayer(getPlayers(), name) });
  },
});

createGameOptions({
  onQuit: () => {
    table.clear();
    list.reset();
    commit({ started: false, players: clearScores(getPlayers()) });
    window.scrollTo(0, 0);
  },
});

document.getElementById('btn-play').addEventListener('click', () => {
  commit({ started: true });
  window.scrollTo(0, 0);
});

document
  .getElementById('btn-download-results')
  .addEventListener('click', () => downloadResults(getPlayers()));

for (const player of getPlayers()) {
  table.add(player);
}
render(getGame());

function getPlayers() {
  return getGame().players;
}

function commit(changes) {
  const game = { ...getGame(), ...changes };
  // With nobody left there is no game to be in.
  game.started &&= game.players.length > 0;

  saveGame(game);
  render(game);
}

function render(game) {
  graph.show(game.players);
  list.show(game.players);
  form.show(game.players);
  showScreen(game);
}
