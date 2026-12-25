import { html } from 'lit-html';
import type { ClearChoice } from '../../game/types.ts';
import { confirmButtons } from './confirm-buttons.ts';

/** What to do with a finished game. `resultsUrl` gives the file to download. */
export function createFinalBar({
  resultsUrl,
  onNewGame,
  redraw,
}: {
  resultsUrl: () => string;
  onNewGame: (choice: ClearChoice) => void;
  redraw: () => void;
}) {
  let asking = false;

  return {
    view() {
      return html`<div id="final-bar" class="bottom-bar">${asking ? confirmation() : actions()}</div>`;
    },

    reset() {
      asking = false;
    },
  };

  function ask(next: boolean) {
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
  function fillDownload({ currentTarget }: Event) {
    (currentTarget as HTMLAnchorElement).href = resultsUrl();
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

  function choose(choice: string) {
    if (choice === 'cancel') {
      ask(false);
    } else {
      onNewGame({ keepPlayers: choice === 'scores' });
    }
  }
}
