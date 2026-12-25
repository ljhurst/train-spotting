import { canStart, phase } from '../game/game.js';
import { wideScreen } from './breakpoint.js';

/**
 * Shows setup, play or the final results, carrying the panels they share to
 * wherever each screen wants them.
 */
export function showScreen(game) {
  const current = phase(game);
  const finished = current === 'finished';

  move('players-panel', game.started ? 'options-slot' : 'setup-slot');
  move('round-entry', finished ? 'fix-slot' : 'round-slot');
  // A finished game reads graph first when stacked, standings first side by side.
  const stacked = finished && !wideScreen.matches;
  move('standings', stacked ? 'standings-after' : 'standings-before');
  document.getElementById('score-column').hidden = stacked;
  // Empty, it would still widen the gap under the columns.
  document.getElementById('standings-after').hidden = !stacked;
  document
    .getElementById('play-screen')
    .classList.toggle('is-finished', finished);
  document.body.classList.toggle('is-playing', game.started);

  document.getElementById('setup-screen').hidden = current !== 'setup';
  document.getElementById('play-screen').hidden = current === 'setup';
  document.getElementById('btn-play').disabled = !canStart(game);

  document.getElementById('winner').hidden = !finished;
  document.getElementById('final-bar').hidden = !finished;
  document.getElementById('game-options').hidden = finished;
  const fix = document.getElementById('fix-score');
  fix.hidden = !finished;
  fix.open &&= finished;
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
