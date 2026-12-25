import { html } from 'lit-html';
import type { Game } from '../../game/types.ts';
import type { Views } from '../types.ts';

/** The player list beside the form that adds to it. */
export function playersPanel(game: Game, { list, form }: Views) {
  return html`<div class="columns is-desktop is-variable is-6 is-flex-direction-row-reverse">
    <div class="column">
      <div class="box">${list.view(game)}</div>
    </div>
    <div class="column">
      <div class="box">
        <h2 class="title is-5">Add a player</h2>
        ${form.view(game)}
      </div>
    </div>
  </div>`;
}
