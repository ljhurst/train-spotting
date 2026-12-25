import { html } from 'lit-html';
import { confirmButtons } from './confirm-buttons.js';

/** What to do with a finished game. `resultsUrl` gives the file to download. */
export function createFinalBar({ resultsUrl, onNewGame, redraw }) {
  let asking = false;

  return {
    view() {
      return html`<div id="final-bar" class="bottom-bar">${asking ? confirmation() : actions()}</div>`;
    },

    reset() {
      asking = false;
    },
  };

  function ask(next) {
    asking = next;
    redraw();
  }

  function actions() {
    return html`<div id="final-actions" class="buttons is-centered">
      <a id="btn-download-results" class="button is-medium" href="#" download="trains-results.json" @click=${fillDownload}>Download results</a>
      <button id="btn-new-game" type="button" class="button is-link is-medium" @click=${() => ask(true)}>Play again</button>
    </div>`;
  }

  // Filled on the click, so the file is stamped with the time it was asked for.
  function fillDownload({ currentTarget }) {
    currentTarget.href = resultsUrl();
  }

  function confirmation() {
    return html`<div id="new-game-confirm">${confirmButtons({
      size: 'is-medium',
      choices: [
        {
          value: 'everything',
          label: 'Clear everything',
          style: 'is-danger is-outlined',
        },
        {
          value: 'scores',
          label: 'Clear scores and play again',
          style: 'is-link',
        },
      ],
      onChoose: choose,
    })}</div>`;
  }

  function choose(choice) {
    if (choice === 'cancel') {
      ask(false);
    } else {
      onNewGame({ keepPlayers: choice === 'scores' });
    }
  }
}
