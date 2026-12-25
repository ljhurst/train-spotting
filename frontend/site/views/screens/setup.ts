import { html } from 'lit-html';
import { canStart } from '../../game/game.ts';
import type { Game } from '../../game/types.ts';
import { lengthPicker } from '../components/length-picker.ts';
import { playersPanel } from '../components/players-panel.ts';
import type { Views } from '../types.ts';

export function setupScreen(game: Game, views: Views) {
  return html`<div id="setup-screen">
    <section class="section pt-0">
      <div class="container is-max-desktop">
        ${playersPanel(game, views)}
        ${lengthPicker(game, views.onChooseLength)}
      </div>
    </section>
    <div class="bottom-bar">
      <button id="btn-play" type="button" class="button is-link is-medium" ?disabled=${!canStart(game)} @click=${views.onPlay}>Let's play</button>
    </div>
  </div>`;
}
