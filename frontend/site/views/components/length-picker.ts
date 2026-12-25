import { html } from 'lit-html';
import type { Game, StartingDouble } from '../../game/types.ts';
import './length-picker.css';

const LENGTHS: { startingDouble: StartingDouble; label: string }[] = [
  { startingDouble: 12, label: 'Full game' },
  { startingDouble: 6, label: 'Half game' },
];

/** Picks the double the game starts on. */
export function lengthPicker(
  game: Game,
  onChoose: (startingDouble: StartingDouble) => void,
) {
  return html`<div id="length-picker" class="box">
    <h2 class="title is-5">Game length</h2>
    <div class="field has-addons">
      ${LENGTHS.map(({ startingDouble, label }) => {
        const picked = startingDouble === game.startingDouble;

        return html`<p class="control is-expanded">
          <button type="button" class="button is-fullwidth py-2 ${picked ? 'is-link is-light is-selected' : ''}" data-double=${startingDouble} aria-pressed=${String(picked)} @click=${() => onChoose(startingDouble)}>
            <span class="has-text-weight-semibold">${label}</span>
            <span class="is-size-7">double ${startingDouble}</span>
          </button>
        </p>`;
      })}
    </div>
  </div>`;
}
