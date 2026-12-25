import { ROUNDS, savedRounds } from '../scores/rounds.js';

/** Every saved score; `onPick` gets the index of the round tapped. */
export function createRoundSheet({ onPick }) {
  const section = document.getElementById('all-rounds');
  const table = document.getElementById('round-sheet');

  table.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) {
      onPick(Number(button.dataset.round));
    }
  });

  return {
    show(players) {
      const saved = savedRounds(players);
      section.hidden = saved === 0;

      const head = createRow(
        createCell('th', ''),
        players.map(({ name }) => createCell('th', name)),
      );
      const body = ROUNDS.slice(0, saved).map((round, index) =>
        createRow(
          createCell('th', round),
          players.map(({ rounds }) => createScoreCell(rounds[round], index)),
        ),
      );
      table.replaceChildren(head, ...body);
    },
  };
}

function createRow(first, rest) {
  const row = document.createElement('tr');
  row.append(first, ...rest);
  return row;
}

function createCell(tag, text) {
  const cell = document.createElement(tag);
  cell.textContent = text;
  return cell;
}

function createScoreCell(score, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button is-ghost is-small';
  button.dataset.round = index;
  button.textContent = score;

  const cell = document.createElement('td');
  cell.append(button);
  return cell;
}
