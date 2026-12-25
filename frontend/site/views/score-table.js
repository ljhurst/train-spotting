import { ROUNDS } from '../scores/rounds.js';
import { trainImage } from '../trains.js';

/** One row of score boxes per player. */
export function createScoreTable(body, { onScore }) {
  return {
    add(player) {
      const { name } = player;
      const row = createPlayerRow(player);

      for (const input of row.querySelectorAll('input.score-input')) {
        input.addEventListener('change', () => {
          onScore(name, input.dataset.round, parseInt(input.value, 10));
        });
      }

      body.appendChild(row);
      setTabIndexes(body);
    },

    remove(name) {
      [...body.rows].find((row) => row.dataset.name === name)?.remove();
      setTabIndexes(body);
    },

    clear() {
      for (const input of body.querySelectorAll('input.score-input')) {
        input.value = '';
      }
    },
  };
}

function createPlayerRow({ name, color, rounds }) {
  const scoreCells = ROUNDS.map(
    (round) =>
      `<td><input class="input is-small score-input" type="number" data-round="${round}"></td>`,
  ).join('');

  const row = document.createElement('tr');
  row.innerHTML = `
    <td>
      <div class="level is-mobile">
        <div class="level-left">
          <div class="level-item">
            <span class="player-name mr-4"></span>
            <figure class="image is-32x32"><img class="is-rounded" src="${trainImage(color)}"></figure>
          </div>
        </div>
      </div>
    </td>
    ${scoreCells}
  `;
  row.dataset.name = name;
  row.querySelector('.player-name').textContent = name;

  for (const round of ROUNDS) {
    if (round in rounds) {
      row.querySelector(`input[data-round="${round}"]`).value = rounds[round];
    }
  }

  return row;
}

// Tab moves down the players for one round before starting the next.
function setTabIndexes(body) {
  const numPlayers = body.rows.length;

  body.querySelectorAll('input.score-input').forEach((input, index) => {
    input.tabIndex =
      (index % ROUNDS.length) * numPlayers +
      Math.floor(index / ROUNDS.length) +
      10;
  });
}
