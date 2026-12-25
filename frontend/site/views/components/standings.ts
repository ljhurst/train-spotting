import type { Game } from '../../game/types.ts';
import type { Selection } from '../state/selection.ts';
import './standings.css';
import { html, nothing } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { savedRounds } from '../../game/rounds.ts';
import { type Standing, standings } from '../../game/standings.ts';
import { playerLine } from './player-line.ts';

/** The ranked players. Tapping one picks them out. */
export function createStandings({ selection }: { selection: Selection }) {
  return {
    view({ players }: Game) {
      if (savedRounds(players) === 0) {
        return nothing;
      }

      return html`<div id="standings" class="box round-card">
        <h2 class="title is-5 mb-2">Standings</h2>
        <p class="is-size-7 mb-2">Lowest wins. Tap a player to highlight their line.</p>
        <div id="standing-rows">${repeat(standings(players), ({ name }) => name, row)}</div>
      </div>`;
    },

    reveal() {
      document
        .getElementById('standings')
        ?.scrollIntoView({ behavior: 'smooth' });
    },
  };

  function row({ rank, name, color, last, total }: Standing) {
    return html`<button type="button" class="standing-row player-line is-plain" data-name=${name} aria-pressed=${String(name === selection.name)} @click=${() => selection.toggle(name)}>${playerLine(
      {
        color,
        leading: html`<span class="standing-rank">${rank}</span>`,
        name: html`<span class="player-name has-text-weight-semibold">${name}</span>`,
        trailing: html`
          <span class="standing-last is-size-7">+${last}</span>
          <span class="standing-total has-text-weight-bold">${total}</span>`,
      },
    )}</button>`;
  }
}
