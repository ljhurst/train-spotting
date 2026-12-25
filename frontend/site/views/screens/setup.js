import { html } from 'lit-html';
import { canStart } from '../../game/game.js';
import { playersPanel } from '../components/players-panel.js';

export function setupScreen(game, views) {
  return html`<div id="setup-screen">
    <section class="section pt-0">
      <div class="container is-max-desktop">${playersPanel(game, views)}</div>
    </section>
    <div class="bottom-bar">
      <button id="btn-play" type="button" class="button is-link is-medium" ?disabled=${!canStart(game)} @click=${views.onPlay}>Let's play</button>
    </div>
  </div>`;
}
