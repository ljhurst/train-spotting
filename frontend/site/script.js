import { version } from '../package.json';
import {
  correctScore,
  join,
  leave,
  phase,
  playRound,
  reset,
  start,
} from './game/game.js';
import { createGraph } from './graph/chart.js';
import { downloadResults } from './results/download.js';
import { getGame, saveGame } from './storage/session.js';
import { createAddPlayerForm } from './views/add-player-form.js';
import { wideScreen } from './views/breakpoint.js';
import { createFinalResults } from './views/final-results.js';
import { createGameOptions } from './views/game-options.js';
import { createPlayerList } from './views/player-list.js';
import { createRoundEntry } from './views/round-entry.js';
import { createRoundSheet } from './views/round-sheet.js';
import { revealRound, showScreen } from './views/screens.js';
import { createStandings } from './views/standings.js';

document.getElementById('app-version').textContent = `v${version}`;

const graph = createGraph(document.getElementById('canvas'));

const entry = createRoundEntry({
  onSave: (scores) => {
    commit(playRound(getGame(), scores));
    if (phase(getGame()) === 'finished') {
      window.scrollTo(0, 0);
    } else if (wideScreen.matches) {
      entry.focusFirst();
    } else {
      document
        .getElementById('standings')
        .scrollIntoView({ behavior: 'smooth' });
    }
  },
  onEdit: (name, round, score) =>
    commit(correctScore(getGame(), name, round, score)),
  onPickName: (name) => ranking.toggle(name),
});

const sheet = createRoundSheet({
  onPick: (index) => {
    entry.goTo(index);
    revealRound();
  },
});

const ranking = createStandings({
  onPick: (name) => {
    graph.highlight(name);
    entry.markPicked(name);
  },
});

const form = createAddPlayerForm({
  getPlayers,
  onAdd: (name, color) => commit(join(getGame(), name, color)),
});

const list = createPlayerList({
  onRemove: (name) => commit(leave(getGame(), name)),
});

const results = createFinalResults({
  onDownload: () => downloadResults(getPlayers()),
  onNewGame: startOver,
});

createGameOptions({ onQuit: startOver });

document.getElementById('btn-play').addEventListener('click', () => {
  commit(start(getGame()));
  window.scrollTo(0, 0);
});

wideScreen.addEventListener('change', () => render(getGame()));
render(getGame());

function getPlayers() {
  return getGame().players;
}

function startOver(choice) {
  entry.reset();
  list.reset();
  ranking.reset();
  results.reset();
  commit(reset(getGame(), choice));
  window.scrollTo(0, 0);
}

function commit(game) {
  saveGame(game);
  render(game);
}

function render(game) {
  graph.show(game.players);
  list.show(game.players);
  form.show(game.players);
  entry.show(game.players);
  sheet.show(game.players);
  ranking.show(game.players);
  results.show(game.players);
  showScreen(game);
}
