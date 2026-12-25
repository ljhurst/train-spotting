import './columns.css';
import { html, nothing } from 'lit-html';
import { wideScreen } from '../breakpoint.js';
import { graphCard } from '../components/graph-card.js';
import { winner } from '../components/winner.js';

export function finishedScreen(
  game,
  { entry, ranking, graph, sheet, finalBar },
) {
  const standings = ranking.view(game);
  // Reads graph first when stacked, standings first side by side.
  const wide = wideScreen.matches;

  return html`<div id="play-screen">
    <section class="section pt-0">
      <div class="container is-max-desktop">
        ${winner(game.players)}
        <div class="columns is-desktop">
          ${wide ? html`<div id="score-column" class="column">${standings}</div>` : nothing}
          <div id="graph-column" class="column">${graphCard(graph)}</div>
        </div>
        ${wide ? nothing : html`<div class="block">${standings}</div>`}
        ${sheet.view(game)}
        <details id="fix-score" class="box">
          <summary class="has-text-weight-bold">Fix a score</summary>
          <div class="embedded mt-4">${entry.view(game)}</div>
        </details>
      </div>
    </section>
    ${finalBar.view()}
  </div>`;
}
