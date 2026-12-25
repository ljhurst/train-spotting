import type { Game } from '../../../game/types.ts';
import type { RoundState } from '../../state/round-state.ts';
import type { Selection } from '../../state/selection.ts';
import './round.css';
import { html, nothing } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { phase } from '../../../game/game.ts';
import { doubles, isRoundSaved, savedRounds } from '../../../game/rounds.ts';
import { type Standing, standings } from '../../../game/standings.ts';
import { wideScreen } from '../../breakpoint.ts';
import { moveDown } from './keyboard.ts';
import { scorecardHeadings, scorecardRow } from './row.ts';

/**
 * One round's score boxes. `onEdit` gets one corrected score in a round already
 * saved. On a wide screen the rows also carry the standings.
 */
export function createRoundCard({
  state,
  selection,
  onEdit,
  redraw,
}: {
  state: RoundState;
  selection: Selection;
  onEdit: (name: string, round: number, score: number) => void;
  redraw: () => void;
}) {
  return {
    view(game: Game) {
      const { players } = game;
      const saved = savedRounds(players);
      const dominoes = doubles(game.startingDouble);
      const round = state.index(game);
      // Once finished, the standings have a card of their own.
      const merged = wideScreen.matches && phase(game) !== 'finished';
      const ranked = new Map(standings(players).map((row) => [row.name, row]));

      return html`<div id="round-entry" class="box round-card">
        <div class="round-nav">
          <button id="btn-previous-round" type="button" class="button is-medium" aria-label="Previous round" ?disabled=${round === 0} @click=${() => goTo(round - 1)}>&lsaquo;</button>
          <div class="has-text-centered">
            <img id="round-tile" class="round-tile" src="/assets/double-${dominoes[round]}.jpg" alt="double ${dominoes[round]}">
            <p id="round-number" class="is-size-7 mt-1">Round ${round + 1} of ${dominoes.length}</p>
          </div>
          <button id="btn-next-round" type="button" class="button is-medium" aria-label="Next round" ?disabled=${round >= saved || round === dominoes.length - 1} @click=${() => goTo(round + 1)}>&rsaquo;</button>
        </div>
        <div id="round-scores" @input=${(event: Event) => type(game, event)} @change=${(event: Event) => correct(game, event)} @keydown=${moveDown}>
          ${merged && saved > 0 ? scorecardHeadings() : nothing}
          ${repeat(
            state.rows(game, { ranked: merged }),
            ({ name }) => name,
            (player, position) =>
              scorecardRow({
                player,
                position,
                score: state.value(game, player.name),
                standing: merged
                  ? standingText(ranked.get(player.name) as Standing, saved)
                  : undefined,
                picked: selection.name,
                onPickName: selection.toggle,
              }),
          )}
        </div>
      </div>`;
    },

    /** Goes to a saved round and scrolls to it, opening the section around it. */
    reveal(round: number) {
      goTo(round);
      const element = document.getElementById('round-entry');
      const section = element?.closest('details');
      if (section) {
        section.open = true;
      }
      element?.scrollIntoView();
    },
  };

  function goTo(round: number) {
    state.show(round);
    redraw();
  }

  // A saved round is left alone until the change is committed, or a redraw would
  // put the old score back mid-typing.
  function type(game: Game, event: Event) {
    const target = event.target as HTMLInputElement;
    target.value = target.value.replace(/\D/g, '');
    if (!isRoundSaved(game.players, state.index(game))) {
      state.type(target.dataset.name as string, target.value);
      redraw();
    }
  }

  function correct(game: Game, event: Event) {
    const target = event.target as HTMLInputElement;
    const round = state.index(game);
    if (!isRoundSaved(game.players, round)) {
      return;
    }

    // An emptied box is drawn again with the score it had.
    if (target.value === '') {
      redraw();
      return;
    }
    onEdit(target.dataset.name as string, round, Number(target.value));
  }
}

function standingText({ rank, last, total }: Standing, saved: number) {
  return saved > 0
    ? { rank, last: `+${last}`, total }
    : { rank: '', last: '', total: '' };
}
