import type { Game, Player } from '../../game/types.ts';
import './round-sheet.css';
import { html, nothing } from 'lit-html';
import { doubles, savedRounds } from '../../game/rounds.ts';

/** Every saved score; `onPick` gets the round tapped. */
export function createRoundSheet({
  onPick,
}: {
  onPick: (round: number) => void;
}) {
  return {
    view({ startingDouble, players }: Game) {
      const saved = savedRounds(players);
      if (saved === 0) {
        return nothing;
      }

      return html`<details id="all-rounds" class="box">
        <summary class="has-text-weight-bold">All rounds</summary>
        <p class="is-size-7 mt-2">Tap a score to fix that round.</p>
        <div class="table-container">
          <table id="round-sheet" class="table is-narrow">${rows(players, doubles(startingDouble).slice(0, saved))}</table>
        </div>
      </details>`;
    },
  };

  // A template of their own, so no `tbody` is added around them.
  function rows(players: Player[], played: number[]) {
    return html`
      <tr><th></th>${players.map(({ name }) => html`<th>${name}</th>`)}</tr>
      ${played.map(
        (domino, round) =>
          html`<tr><th>${domino}</th>${players.map(({ scores }) => scoreCell(scores[round], round))}</tr>`,
      )}`;
  }

  function scoreCell(score: number, round: number) {
    return html`<td><button type="button" class="button is-ghost is-small" data-round=${round} @click=${() => onPick(round)}>${score}</button></td>`;
  }
}
