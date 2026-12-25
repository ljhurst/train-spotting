import type { Game, Player } from '../../game/types.ts';
import './round-sheet.css';
import { html, nothing } from 'lit-html';
import { ROUNDS, savedRounds } from '../../game/rounds.ts';

/** Every saved score; `onPick` gets the index of the round tapped. */
export function createRoundSheet({
  onPick,
}: {
  onPick: (index: number) => void;
}) {
  return {
    view({ players }: Game) {
      const saved = savedRounds(players);
      if (saved === 0) {
        return nothing;
      }

      return html`<details id="all-rounds" class="box">
        <summary class="has-text-weight-bold">All rounds</summary>
        <p class="is-size-7 mt-2">Tap a score to fix that round.</p>
        <div class="table-container">
          <table id="round-sheet" class="table is-narrow">${rows(players, saved)}</table>
        </div>
      </details>`;
    },
  };

  // A template of their own, so no `tbody` is added around them.
  function rows(players: Player[], saved: number) {
    return html`
      <tr><th></th>${players.map(({ name }) => html`<th>${name}</th>`)}</tr>
      ${ROUNDS.slice(0, saved).map(
        (round, index) =>
          html`<tr><th>${round}</th>${players.map(({ rounds }) => scoreCell(rounds[round], index))}</tr>`,
      )}`;
  }

  function scoreCell(score: number, index: number) {
    return html`<td><button type="button" class="button is-ghost is-small" data-round=${index} @click=${() => onPick(index)}>${score}</button></td>`;
  }
}
