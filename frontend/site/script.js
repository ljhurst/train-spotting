import { version } from '../package.json';
import { createGraph } from './graph/chart.js';
import { downloadResults } from './results/download.js';
import {
  addPlayer,
  clearScores,
  removePlayer,
  saveRound,
  setScore,
} from './scores/players.js';
import { isFinished } from './scores/rounds.js';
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
  onSave: (round, scores) => {
    commit({ players: saveRound(getPlayers(), round, scores) });
    if (isFinished(getPlayers())) {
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
    commit({ players: setScore(getPlayers(), name, round, score) }),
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
  onAdd: (name, color) =>
    commit({ players: addPlayer(getPlayers(), name, color) }),
});

const list = createPlayerList({
  onRemove: (name) => commit({ players: removePlayer(getPlayers(), name) }),
});

const results = createFinalResults({
  onDownload: () => downloadResults(getPlayers()),
  onNewGame: startOver,
});

createGameOptions({ onQuit: startOver });

document.getElementById('btn-play').addEventListener('click', () => {
  commit({ started: true });
  window.scrollTo(0, 0);
});

wideScreen.addEventListener('change', () => render(getGame()));
render(getGame());

function getPlayers() {
  return getGame().players;
}

function startOver({ keepPlayers }) {
  entry.reset();
  list.reset();
  ranking.reset();
  results.reset();
  const players = keepPlayers ? clearScores(getPlayers()) : [];
  commit({ started: false, players });
  window.scrollTo(0, 0);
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
  entry.show(game.players);
  sheet.show(game.players);
  ranking.show(game.players);
  results.show(game.players);
  showScreen(game);
}
