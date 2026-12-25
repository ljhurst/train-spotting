import { ROUNDS, savedRounds } from '../scores/rounds.js';

/**
 * Shows setup, play or the final results, carrying the panels they share to
 * wherever each screen wants them.
 */
export function showScreen(game) {
  const finished = isFinished(game);

  move('players-panel', game.started ? 'options-slot' : 'setup-slot');
  move('round-entry', finished ? 'fix-slot' : 'round-slot');
  move('standings', finished ? 'standings-after' : 'standings-before');

  document.getElementById('setup-screen').hidden = game.started;
  document.getElementById('play-screen').hidden = !game.started;
  document.getElementById('btn-play').disabled = game.players.length < 2;

  document.getElementById('winner').hidden = !finished;
  document.getElementById('final-bar').hidden = !finished;
  document.getElementById('game-options').hidden = finished;
  const fix = document.getElementById('fix-score');
  fix.hidden = !finished;
  fix.open &&= finished;
}

export function isFinished({ started, players }) {
  return started && savedRounds(players) === ROUNDS.length;
}

/** Scrolls to the round card, opening the section around it if there is one. */
export function revealRound() {
  const card = document.getElementById('round-entry');
  const section = card.closest('details');
  if (section) {
    section.open = true;
  }
  card.scrollIntoView();
}

// Moving a node drops its focus, so only move it between screens.
function move(id, slotId) {
  const node = document.getElementById(id);
  const slot = document.getElementById(slotId);
  if (node.parentElement !== slot) {
    slot.append(node);
  }
}
