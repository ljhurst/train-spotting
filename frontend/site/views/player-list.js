import { hasScores } from '../scores/players.js';
import { trainImage } from '../trains.js';

/**
 * Who is in the game. `onRemove` gets a name, after a confirmation if that
 * player has scores to lose.
 */
export function createPlayerList({ onRemove }) {
  const list = document.getElementById('player-list');
  const count = document.getElementById('player-count');
  let players = [];
  let confirming = null;

  list.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }

    const { action, name } = button.dataset;
    const player = players.find((candidate) => candidate.name === name);
    if (action === 'remove' && hasScores(player)) {
      confirming = name;
      render();
    } else if (action === 'keep') {
      confirming = null;
      render();
    } else {
      confirming = null;
      onRemove(name);
    }
  });

  return {
    show(next) {
      players = next;
      render();
    },

    reset() {
      confirming = null;
      render();
    },
  };

  function render() {
    count.textContent = `Players (${players.length})`;
    list.replaceChildren(
      ...players.map((player) =>
        player.name === confirming
          ? createConfirmation(player)
          : createRow(player),
      ),
    );
  }
}

function createRow({ name, color }) {
  const row = document.createElement('div');
  row.className = 'player-row py-2';
  row.innerHTML = `
    <figure class="image is-32x32"><img class="is-rounded" src="${trainImage(color)}" alt="${color} train"></figure>
    <span class="player-row-name has-text-weight-semibold"></span>
    <button type="button" class="button is-danger is-outlined" data-action="remove">&times;</button>
  `;
  row.querySelector('.player-row-name').textContent = name;

  const button = row.querySelector('button');
  button.dataset.name = name;
  button.setAttribute('aria-label', `Remove ${name}`);

  return row;
}

function createConfirmation({ name }) {
  const box = document.createElement('div');
  box.className = 'notification is-danger is-light mb-2';
  box.innerHTML = `
    <p class="mb-3"></p>
    <div class="buttons">
      <button type="button" class="button" data-action="keep">Keep</button>
      <button type="button" class="button is-danger" data-action="confirm">Remove</button>
    </div>
  `;
  box.querySelector('p').textContent = `Remove ${name} and their scores?`;
  for (const button of box.querySelectorAll('button')) {
    button.dataset.name = name;
  }

  return box;
}
