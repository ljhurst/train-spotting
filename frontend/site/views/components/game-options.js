import { html } from 'lit-html';
import { clearChoice } from './clear-choices.js';

/**
 * The collapsed section holding the players and, behind a confirmation, quitting.
 * `views` are the ones its players panel is drawn from.
 */
export function createGameOptions({ views, onQuit, redraw }) {
  let asking = false;

  const onChoice = clearChoice({
    onCancel: () => ask(false),
    onClear: (choice) => {
      asking = false;
      onQuit(choice);
    },
  });

  return {
    views,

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
    return html`<div id="quit-confirm" class="buttons is-centered confirm-buttons" @click=${onChoice}>
      <button type="button" class="button" data-clear="cancel">Cancel</button>
      <button type="button" class="button is-danger is-outlined" data-clear="everything">Clear everything</button>
      <button type="button" class="button is-danger" data-clear="scores">Clear scores</button>
    </div>`;
  }
}
