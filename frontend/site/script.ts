import { render } from 'lit-html';
import { version } from '../package.json';
import {
  correctScore,
  join,
  leave,
  playRound,
  reset,
  setLength,
  start,
} from './game/game.ts';
import type { ClearChoice, Game } from './game/types.ts';
import { createGraph } from './graph/chart.ts';
import { resultsUrl } from './results/download.ts';
import { getGame, saveGame } from './storage/session.ts';
import { app } from './views/app.ts';
import { wideScreen } from './views/breakpoint.ts';
import { createAddPlayerForm } from './views/components/add-player-form.ts';
import { createFinalBar } from './views/components/final-bar.ts';
import { createGameOptions } from './views/components/game-options.ts';
import { createPlayerList } from './views/components/player-list.ts';
import { createRoundBar } from './views/components/round/bar.ts';
import { createRoundCard } from './views/components/round/card.ts';
import { createRoundSheet } from './views/components/round-sheet.ts';
import { createStandings } from './views/components/standings.ts';
import { createRoundState } from './views/state/round-state.ts';
import { createSelection } from './views/state/selection.ts';
import type { Views } from './views/types.ts';

(document.getElementById('app-version') as HTMLElement).textContent =
  `v${version}`;

const root = document.getElementById('app') as HTMLElement;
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
  onPick: (round) => card.reveal(round),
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
  resultsUrl: () => resultsUrl(getGame()),
  onNewGame: startOver,
  redraw: draw,
});

const options = createGameOptions({
  onQuit: startOver,
  redraw: draw,
});

const views: Views = {
  card,
  bar,
  sheet,
  ranking,
  form,
  list,
  finalBar,
  options,
  graph,
  onChooseLength: (startingDouble) =>
    commit(setLength(getGame(), startingDouble)),
  onPlay: () => {
    commit(start(getGame()));
    window.scrollTo(0, 0);
  },
};

wideScreen.addEventListener('change', draw);
graph.show(getGame());
draw();

function getPlayers() {
  return getGame().players;
}

function startOver(choice: ClearChoice) {
  roundState.reset();
  list.reset();
  finalBar.reset();
  commit(reset(getGame(), choice));
  selection.clear();
  window.scrollTo(0, 0);
}

function commit(game: Game) {
  saveGame(game);
  graph.show(game);
  draw();
  return game;
}

function draw() {
  render(app(getGame(), views), root);
}
