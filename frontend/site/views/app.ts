import type { Game, Phase } from '../game/types.ts';
import type { Views } from './types.ts';
import './screens/bottom-bar.css';
import { html } from 'lit-html';
import { phase } from '../game/game.ts';
import { finishedScreen } from './screens/finished.ts';
import { playScreen } from './screens/play.ts';
import { setupScreen } from './screens/setup.ts';

const screens: Record<Phase, typeof setupScreen> = {
  setup: setupScreen,
  play: playScreen,
  finished: finishedScreen,
};

/** The whole page above the footer: the title and the screen the game is on. */
export function app(game: Game, views: Views) {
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
