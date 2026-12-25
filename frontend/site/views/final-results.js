import { phase } from '../game/game.js';
import { biggestBlowUp, standings } from '../game/standings.js';
import { createClearChoices } from './clear-choices.js';

const names = new Intl.ListFormat('en-GB', { type: 'conjunction' });

/** The winner, the biggest blow-up and what to do with a finished game. */
export function createFinalResults({ onDownload, onNewGame }) {
  const actions = document.getElementById('final-actions');
  const confirmation = document.getElementById('new-game-confirm');

  document
    .getElementById('btn-download-results')
    .addEventListener('click', onDownload);
  document
    .getElementById('btn-new-game')
    .addEventListener('click', () => ask(true));
  createClearChoices(confirmation, {
    onCancel: () => ask(false),
    onClear: onNewGame,
  });

  return {
    show(game) {
      if (phase(game) !== 'finished') {
        return;
      }
      const { players } = game;

      const winners = standings(players).filter(({ rank }) => rank === 1);
      const verb = winners.length === 1 ? 'wins' : 'tie';
      document.getElementById('winner-name').textContent =
        `${names.format(winners.map(({ name }) => name))} ${verb}`;
      document.getElementById('winner-total').textContent =
        `${winners[0].total} points`;

      const { name, round, score } = biggestBlowUp(players);
      document.getElementById('blow-up').textContent =
        `Biggest blow-up: ${name}, +${score} on double ${round}`;
    },

    reset() {
      ask(false);
    },
  };

  function ask(asking) {
    actions.hidden = asking;
    confirmation.hidden = !asking;
  }
}
