import './columns.css';
import { html, nothing } from 'lit-html';
import { wideScreen } from '../breakpoint.js';
import { graphCard } from '../components/graph-card.js';
import { playersPanel } from '../components/players-panel.js';

export function playScreen(game, views) {
  const { card, bar, ranking, graph, sheet, options } = views;
  // A wide scorecard carries the standings itself.
  const standings = wideScreen.matches
    ? nothing
    : html`<div class="block">${ranking.view(game)}</div>`;

  return html`<div id="play-screen">
    <section class="section pt-0">
      <div class="container is-max-desktop">
        <div class="columns is-desktop">
          <div id="score-column" class="column">
            <div class="block">${card.view(game)}</div>
            ${standings}
          </div>
          <div id="graph-column" class="column">${graphCard(graph)}</div>
        </div>
        ${sheet.view(game)}
        ${options.view(playersPanel(game, views))}
      </div>
    </section>
    ${bar.view(game)}
  </div>`;
}
