import { html } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { hasScores } from '../../game/players.js';
import { confirmButtons } from './confirm-buttons.js';
import { playerLine } from './player-line.js';

/**
 * Who is in the game. `onRemove` gets a name, after a confirmation if that
 * player has scores to lose.
 */
export function createPlayerList({ onRemove, redraw }) {
  let confirming = null;

  return {
    view({ players }) {
      return html`<h2 id="player-count" class="title is-5">Players (${players.length})</h2>
        <div id="player-list">${repeat(
          players,
          ({ name }) => name,
          (player) =>
            player.name === confirming ? confirmation(player) : row(player),
        )}</div>`;
    },

    reset() {
      confirming = null;
    },
  };

  function ask(name) {
    confirming = name;
    redraw();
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
    return html`<div class="py-2" data-name=${name}>${confirmButtons({
      choices: [
        { value: 'remove', label: `Remove ${name}`, style: 'is-danger' },
      ],
      onChoose: (choice) => (choice === 'remove' ? remove(name) : ask(null)),
    })}</div>`;
  }
}
