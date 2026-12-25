import { render } from 'lit-html';
import { version } from '../package.json';
import {
  correctScore,
  join,
  leave,
  playRound,
  reset,
  start,
} from './game/game.js';
import { createGraph } from './graph/chart.js';
import { downloadResults } from './results/download.js';
import { getGame, saveGame } from './storage/session.js';
import { app } from './views/app.js';
import { wideScreen } from './views/breakpoint.js';
import { createAddPlayerForm } from './views/components/add-player-form.js';
import { createFinalBar } from './views/components/final-bar.js';
import { createGameOptions } from './views/components/game-options.js';
import { createPlayerList } from './views/components/player-list.js';
import { createRoundEntry } from './views/components/round-entry.js';
import { createRoundSheet } from './views/components/round-sheet.js';
import { createStandings } from './views/components/standings.js';

document.getElementById('app-version').textContent = `v${version}`;

const root = document.getElementById('app');
const graph = createGraph();

const entry = createRoundEntry({
  onSave: (scores) => commit(playRound(getGame(), scores)),
  onEdit: (name, round, score) =>
    commit(correctScore(getGame(), name, round, score)),
  onPickName: (name) => ranking.toggle(name),
  onShowLeaders: () => ranking.reveal(),
  redraw: draw,
});

const sheet = createRoundSheet({
  onPick: (index) => entry.reveal(index),
});

const ranking = createStandings({
  onPick: (name) => {
    graph.highlight(name);
    entry.markPicked(name);
  },
  redraw: draw,
});

const form = createAddPlayerForm({
  getPlayers,
  onAdd: (name, color) => commit(join(getGame(), name, color)),
});

const list = createPlayerList({
  onRemove: (name) => {
    entry.forget(name);
    commit(leave(getGame(), name));
  },
  redraw: draw,
});

const finalBar = createFinalBar({
  onDownload: () => downloadResults(getPlayers()),
  onNewGame: startOver,
  redraw: draw,
});

const options = createGameOptions({
  onQuit: startOver,
  redraw: draw,
});

const views = {
  entry,
  sheet,
  ranking,
  form,
  list,
  finalBar,
  options,
  graph,
  onPlay: () => {
    commit(start(getGame()));
    window.scrollTo(0, 0);
  },
};

wideScreen.addEventListener('change', draw);
graph.show(getPlayers());
draw();

function getPlayers() {
  return getGame().players;
}

function startOver(choice) {
  entry.reset();
  list.reset();
  ranking.reset();
  finalBar.reset();
  commit(reset(getGame(), choice));
  window.scrollTo(0, 0);
}

function commit(game) {
  saveGame(game);
  graph.show(game.players);
  draw();
}

function draw() {
  render(app(getGame(), views), root);
}
