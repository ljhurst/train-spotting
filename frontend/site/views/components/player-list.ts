import type { Game, Player } from '../../game/types.ts';
import './player-list.css';
import { html, nothing } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { hasScores } from '../../game/players.ts';
import { confirmButtons } from './confirm-buttons.ts';
import { playerLine } from './player-line.ts';

/**
 * Who is in the game. `onRemove` gets a name, after a confirmation if that
 * player has scores to lose.
 */
export function createPlayerList({
  onRemove,
  redraw,
}: {
  onRemove: (name: string) => void;
  redraw: () => void;
}) {
  let confirming: string | null = null;

  return {
    view({ players }: Game) {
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

  function ask(name: string | null) {
    confirming = name;
    redraw();
  }

  function remove(name: string) {
    confirming = null;
    onRemove(name);
  }

  function row(player: Player) {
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

  function removeButton(player: Player) {
    const { name } = player;
    const onClick = () => (hasScores(player) ? ask(name) : remove(name));

    return html`<button type="button" class="button is-danger is-outlined" data-action="remove" data-name=${name} aria-label="Remove ${name}" @click=${onClick}>&times;</button>`;
  }

  // Takes the place of the × so the rest of the row stays where it was.
  function confirmation(name: string) {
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
