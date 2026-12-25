import { html, render } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { savedRounds } from '../game/rounds.js';
import { standings } from '../game/standings.js';
import { playerLine } from './player-line.js';

/** The ranked players. `onPick` gets the tapped name, or null when untapped. */
export function createStandings({ onPick }) {
  const section = document.getElementById('standings');
  const list = document.getElementById('standing-rows');
  let players = [];
  let picked = null;

  return {
    show(game) {
      players = game.players;
      section.hidden = savedRounds(players) === 0;
      draw();
    },

    toggle,

    reset() {
      pick(null);
    },
  };

  function toggle(name) {
    pick(name === picked ? null : name);
  }

  function pick(name) {
    picked = name;
    draw();
    onPick(name);
  }

  function draw() {
    render(
      repeat(standings(players), ({ name }) => name, row),
      list,
    );
  }

  function row({ rank, name, color, last, total }) {
    return html`<button type="button" class="standing-row player-line" data-name=${name} aria-pressed=${String(name === picked)} @click=${() => toggle(name)}>${playerLine(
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
