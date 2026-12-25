import { html, render } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { hasScores } from '../game/players.js';
import { playerLine } from './player-line.js';

/**
 * Who is in the game. `onRemove` gets a name, after a confirmation if that
 * player has scores to lose.
 */
export function createPlayerList({ onRemove }) {
  const list = document.getElementById('player-list');
  const count = document.getElementById('player-count');
  let players = [];
  let confirming = null;

  return {
    show(game) {
      players = game.players;
      draw();
    },

    reset() {
      confirming = null;
      draw();
    },
  };

  function draw() {
    count.textContent = `Players (${players.length})`;
    render(
      repeat(
        players,
        ({ name }) => name,
        (player) =>
          player.name === confirming ? confirmation(player) : row(player),
      ),
      list,
    );
  }

  function ask(name) {
    confirming = name;
    draw();
  }

  function remove(name) {
    confirming = null;
    onRemove(name);
  }

  function row(player) {
    const { name, color } = player;
    const onClick = () => (hasScores(player) ? ask(name) : remove(name));

    return html`<div class="player-row player-line py-2">${playerLine({
      color,
      name: html`<span class="player-name has-text-weight-semibold">${name}</span>`,
      trailing: html`<button type="button" class="button is-danger is-outlined" data-action="remove" data-name=${name} aria-label="Remove ${name}" @click=${onClick}>&times;</button>`,
    })}</div>`;
  }

  function confirmation({ name }) {
    return html`<div class="notification is-danger is-light mb-2">
      <p class="mb-3">Remove ${name} and their scores?</p>
      <div class="buttons">
        <button type="button" class="button" data-action="keep" data-name=${name} @click=${() => ask(null)}>Keep</button>
        <button type="button" class="button is-danger" data-action="confirm" data-name=${name} @click=${() => remove(name)}>Remove</button>
      </div>
    </div>`;
  }
}
