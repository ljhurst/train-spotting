import './player-list.css';
import { html, nothing } from 'lit-html';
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
          row,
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
    const asking = name === confirming;

    return html`<div class="player-row player-line py-2 ${asking ? 'is-confirming' : ''}" data-name=${asking ? name : nothing}>${playerLine(
      {
        color,
        name: html`<span class="player-name has-text-weight-semibold">${name}</span>`,
        trailing: asking ? confirmation(name) : removeButton(player),
      },
    )}</div>`;
  }

  function removeButton(player) {
    const { name } = player;
    const onClick = () => (hasScores(player) ? ask(name) : remove(name));

    return html`<button type="button" class="button is-danger is-outlined" data-action="remove" data-name=${name} aria-label="Remove ${name}" @click=${onClick}>&times;</button>`;
  }

  // Takes the place of the × so the rest of the row stays where it was.
  function confirmation(name) {
    return confirmButtons({
      layout: 'is-flex-wrap-nowrap mb-0',
      choices: [
        {
          value: 'remove',
          label: 'Remove',
          description: `Remove ${name}`,
          style: 'is-danger',
        },
      ],
      onChoose: (choice) => (choice === 'remove' ? remove(name) : ask(null)),
    });
  }
}
