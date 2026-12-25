import { html, render } from 'lit-html';
import { ROUNDS, savedRounds } from '../game/rounds.js';

/** Every saved score; `onPick` gets the index of the round tapped. */
export function createRoundSheet({ onPick }) {
  const section = document.getElementById('all-rounds');
  const table = document.getElementById('round-sheet');

  return {
    show({ players }) {
      const saved = savedRounds(players);
      section.hidden = saved === 0;

      render(
        html`
          <tr><th></th>${players.map(({ name }) => html`<th>${name}</th>`)}</tr>
          ${ROUNDS.slice(0, saved).map(
            (round, index) =>
              html`<tr><th>${round}</th>${players.map(({ rounds }) => scoreCell(rounds[round], index))}</tr>`,
          )}`,
        table,
      );
    },
  };

  function scoreCell(score, index) {
    return html`<td><button type="button" class="button is-ghost is-small" data-round=${index} @click=${() => onPick(index)}>${score}</button></td>`;
  }
}
