import { html } from 'lit-html';
import { phase } from '../../../game/game.js';
import { isRoundSaved, ROUNDS, savedRounds } from '../../../game/rounds.js';
import { wideScreen } from '../../breakpoint.js';

/**
 * The button that saves a round. `onSave` gets the scores and returns the game
 * they leave. `onShowLeaders` is called when that leaves them out of view.
 */
export function createRoundBar({ state, onSave, onShowLeaders, redraw }) {
  return {
    view({ players }) {
      const round = state.index(players);
      const saved = isRoundSaved(players, round);
      const label =
        round === ROUNDS.length - 1 ? 'Finish game' : `Save round ${round + 1}`;

      return html`<div id="round-bar" class="bottom-bar">
        <button id="btn-save-round" type="button" class="button is-link is-medium" ?disabled=${!saved && !state.isComplete(players)} @click=${() => (saved ? back() : save(players))}>${saved ? `Back to double ${ROUNDS[savedRounds(players)]}` : label}</button>
      </div>`;
    },
  };

  function back() {
    state.show(null);
    redraw();
  }

  function save(players) {
    const scores = state.scores(players);
    state.reset();
    moveOn(onSave(scores));
  }

  // Shows the leaders after a save, or readies the next round where they are
  // already in view.
  function moveOn(game) {
    if (phase(game) === 'finished') {
      window.scrollTo(0, 0);
    } else if (wideScreen.matches) {
      document.querySelector('#round-scores input')?.focus();
    } else {
      onShowLeaders();
    }
  }
}
