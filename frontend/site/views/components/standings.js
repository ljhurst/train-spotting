import './standings.css';
import { html, nothing } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { savedRounds } from '../../game/rounds.js';
import { standings } from '../../game/standings.js';
import { playerLine } from './player-line.js';

/** The ranked players. `onPick` gets the tapped name, or null when untapped. */
export function createStandings({ onPick, redraw }) {
  let picked = null;

  return {
    view({ players }) {
      if (savedRounds(players) === 0) {
        return nothing;
      }

      return html`<div id="standings" class="box round-card">
        <h2 class="title is-5 mb-2">Standings</h2>
        <p class="is-size-7 mb-2">Lowest wins. Tap a player to highlight their line.</p>
        <div id="standing-rows">${repeat(standings(players), ({ name }) => name, row)}</div>
      </div>`;
    },

    toggle,

    reveal() {
      document
        .getElementById('standings')
        .scrollIntoView({ behavior: 'smooth' });
    },

    reset() {
      picked = null;
      onPick(null);
    },
  };

  function toggle(name) {
    picked = name === picked ? null : name;
    onPick(picked);
    redraw();
  }

  function row({ rank, name, color, last, total }) {
    return html`<button type="button" class="standing-row player-line is-plain" data-name=${name} aria-pressed=${String(name === picked)} @click=${() => toggle(name)}>${playerLine(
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
