import { ROUNDS } from '../scores/rounds.js';

/** One row of score boxes per player. */
export function createScoreTable(body, { onScore, onRemove }) {
  return {
    add(player) {
      const { name } = player;
      const row = createPlayerRow(player);

      for (const input of row.querySelectorAll('input.score-input')) {
        input.addEventListener('change', () => {
          onScore(name, input.dataset.round, parseInt(input.value, 10));
        });
      }
      row.querySelector('button').addEventListener('click', () => {
        row.remove();
        setTabIndexes(body);
        onRemove(name);
      });

      body.appendChild(row);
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
            <figure class="image is-32x32"><img class="is-rounded" src="/assets/${color}-train.jpg"></figure>
          </div>
        </div>
      </div>
    </td>
    ${scoreCells}
    <td><button class="button is-danger is-small is-outlined">X</button></td>
  `;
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
