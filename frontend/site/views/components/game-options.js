import { html } from 'lit-html';
import { confirmButtons } from './confirm-buttons.js';

/** The collapsed section holding the players and, behind a confirmation, quitting. */
export function createGameOptions({ onQuit, redraw }) {
  let asking = false;

  return {
    view(panel) {
      return html`<details id="game-options" class="box mb-5">
        <summary class="has-text-weight-bold">Players and game options</summary>
        <div class="embedded mt-4">${panel}</div>
        <hr>
        ${asking ? confirmation() : quitLink()}
      </details>`;
    },
  };

  function ask(next) {
    asking = next;
    redraw();
  }

  function quitLink() {
    return html`<div class="has-text-centered">
      <button id="btn-quit" type="button" class="button is-ghost has-text-danger" @click=${() => ask(true)}>Quit this game</button>
    </div>`;
  }

  function confirmation() {
    return html`<div id="quit-confirm">${confirmButtons({
      choices: [
        {
          value: 'everything',
          label: 'Clear everything',
          style: 'is-danger is-outlined',
        },
        { value: 'scores', label: 'Clear scores', style: 'is-danger' },
      ],
      onChoose: choose,
    })}</div>`;
  }

  function choose(choice) {
    if (choice === 'cancel') {
      ask(false);
    } else {
      asking = false;
      onQuit({ keepPlayers: choice === 'scores' });
    }
  }
}
