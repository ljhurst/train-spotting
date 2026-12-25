import { createClearChoices } from './clear-choices.js';

/** The collapsed section holding players and, behind a confirmation, quitting. */
export function createGameOptions({ onQuit }) {
  const section = document.getElementById('game-options');
  const link = document.getElementById('quit-link');
  const confirmation = document.getElementById('quit-confirm');

  document
    .getElementById('btn-quit')
    .addEventListener('click', () => ask(true));

  createClearChoices(confirmation, {
    onCancel: () => ask(false),
    onClear: (choice) => {
      ask(false);
      section.open = false;
      onQuit(choice);
    },
  });

  function ask(asking) {
    link.hidden = asking;
    confirmation.hidden = !asking;
  }
}
