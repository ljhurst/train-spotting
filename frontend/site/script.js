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
import { resultsUrl } from './results/download.js';
import { getGame, saveGame } from './storage/session.js';
import { app } from './views/app.js';
import { wideScreen } from './views/breakpoint.js';
import { createAddPlayerForm } from './views/components/add-player-form.js';
import { createFinalBar } from './views/components/final-bar.js';
import { createGameOptions } from './views/components/game-options.js';
import { createPlayerList } from './views/components/player-list.js';
import { createRoundBar } from './views/components/round/bar.js';
import { createRoundCard } from './views/components/round/card.js';
import { createRoundSheet } from './views/components/round-sheet.js';
import { createStandings } from './views/components/standings.js';
import { createRoundState } from './views/state/round-state.js';
import { createSelection } from './views/state/selection.js';

document.getElementById('app-version').textContent = `v${version}`;

const root = document.getElementById('app');
const graph = createGraph();

const roundState = createRoundState();
const selection = createSelection(() => {
  graph.highlight(selection.name);
  draw();
});

const card = createRoundCard({
  state: roundState,
  selection,
  onEdit: (name, round, score) =>
    commit(correctScore(getGame(), name, round, score)),
  redraw: draw,
});

const bar = createRoundBar({
  state: roundState,
  onSave: (scores) => commit(playRound(getGame(), scores)),
  onShowLeaders: () => ranking.reveal(),
  redraw: draw,
});

const sheet = createRoundSheet({
  onPick: (index) => card.reveal(index),
});

const ranking = createStandings({ selection });

const form = createAddPlayerForm({
  getPlayers,
  onAdd: (name, color) => commit(join(getGame(), name, color)),
});

const list = createPlayerList({
  onRemove: (name) => {
    roundState.forget(name);
    commit(leave(getGame(), name));
  },
  redraw: draw,
});

const finalBar = createFinalBar({
  resultsUrl: () => resultsUrl(getPlayers()),
  onNewGame: startOver,
  redraw: draw,
});

const options = createGameOptions({
  onQuit: startOver,
  redraw: draw,
});

const views = {
  card,
  bar,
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
  roundState.reset();
  list.reset();
  finalBar.reset();
  commit(reset(getGame(), choice));
  selection.clear();
  window.scrollTo(0, 0);
}

function commit(game) {
  saveGame(game);
  graph.show(game.players);
  draw();
  return game;
}

function draw() {
  render(app(getGame(), views), root);
}
