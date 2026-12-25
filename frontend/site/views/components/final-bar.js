import { html } from 'lit-html';
import { clearChoice } from './clear-choices.js';

/** What to do with a finished game. */
export function createFinalBar({ onDownload, onNewGame, redraw }) {
  let asking = false;

  const onChoice = clearChoice({
    onCancel: () => ask(false),
    onClear: onNewGame,
  });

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
    return html`<div id="final-actions" class="buttons is-centered mb-5">
      <button id="btn-download-results" type="button" class="button is-info is-medium" @click=${onDownload}>Download results</button>
      <button id="btn-new-game" type="button" class="button is-link is-medium" @click=${() => ask(true)}>Play again</button>
    </div>`;
  }

  function confirmation() {
    return html`<div id="new-game-confirm" class="buttons is-centered confirm-buttons" @click=${onChoice}>
      <button type="button" class="button is-medium" data-clear="cancel">Cancel</button>
      <button type="button" class="button is-danger is-outlined is-medium" data-clear="everything">Clear everything</button>
      <button type="button" class="button is-link is-medium" data-clear="scores">Clear scores and play again</button>
    </div>`;
  }
}
