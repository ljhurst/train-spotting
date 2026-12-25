import './screens/bottom-bar.css';
import { html } from 'lit-html';
import { phase } from '../game/game.js';
import { finishedScreen } from './screens/finished.js';
import { playScreen } from './screens/play.js';
import { setupScreen } from './screens/setup.js';

const screens = {
  setup: setupScreen,
  play: playScreen,
  finished: finishedScreen,
};

/** The whole page above the footer: the title and the screen the game is on. */
export function app(game, views) {
  const current = phase(game);

  return html`<div class=${current === 'setup' ? '' : 'is-playing'}>
    <section class="section">
      <div class="container is-max-desktop">
        <h1 class="title">Trains</h1>
      </div>
    </section>
    ${screens[current](game, views)}
  </div>`;
}
