import { html } from 'lit-html';
import { phase } from '../../../game/game.ts';
import { doubles, isRoundSaved, savedRounds } from '../../../game/rounds.ts';
import type { Game, Scores } from '../../../game/types.ts';
import { wideScreen } from '../../breakpoint.ts';
import type { RoundState } from '../../state/round-state.ts';

/**
 * The button that saves a round. `onSave` gets the scores and returns the game
 * they leave. `onShowLeaders` is called when that leaves them out of view.
 */
export function createRoundBar({
  state,
  onSave,
  onShowLeaders,
  redraw,
}: {
  state: RoundState;
  onSave: (scores: Scores) => Game;
  onShowLeaders: () => void;
  redraw: () => void;
}) {
  return {
    view(game: Game) {
      const { players } = game;
      const dominoes = doubles(game.startingDouble);
      const round = state.index(game);
      const saved = isRoundSaved(players, round);
      const label =
        round === dominoes.length - 1
          ? 'Finish game'
          : `Save round ${round + 1}`;

      return html`<div id="round-bar" class="bottom-bar">
        <button id="btn-save-round" type="button" class="button is-link is-medium" ?disabled=${!saved && !state.isComplete(game)} @click=${() => (saved ? back() : save(game))}>${saved ? `Back to double ${dominoes[savedRounds(players)]}` : label}</button>
      </div>`;
    },
  };

  function back() {
    state.show(null);
    redraw();
  }

  function save(game: Game) {
    const scores = state.scores(game);
    state.reset();
    moveOn(onSave(scores));
  }

  // Shows the leaders after a save, or readies the next round where they are
  // already in view.
  function moveOn(game: Game) {
    if (phase(game) === 'finished') {
      window.scrollTo(0, 0);
    } else if (wideScreen.matches) {
      document.querySelector<HTMLInputElement>('#round-scores input')?.focus();
    } else {
      onShowLeaders();
    }
  }
}
