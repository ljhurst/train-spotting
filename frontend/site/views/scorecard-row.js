import { trainImage } from '../trains.js';

/** A player's score box. A merged row also has cells for their standing. */
export function createRow({ name, color }, position, merged) {
  const row = document.createElement('div');
  row.className = 'round-row';
  row.innerHTML = `
    <figure class="image is-32x32"><img class="is-rounded" src="${trainImage(color)}" alt="${color} train"></figure>
    <label class="round-name has-text-weight-semibold" for="score-${position}"></label>
    <input id="score-${position}" class="input round-score" type="text" inputmode="numeric" enterkeyhint="next" maxlength="3" autocomplete="off">
  `;
  row.querySelector('label').textContent = name;
  const input = row.querySelector('input');
  input.dataset.name = name;
  if (merged) {
    addStandingCells(row, name);
    input.setAttribute('aria-label', `${name} score`);
  }

  return row;
}

// Beside the graph a name picks out its line, so it is a button, not a label.
function addStandingCells(row, name) {
  const pick = document.createElement('button');
  pick.type = 'button';
  pick.tabIndex = -1;
  pick.className = 'round-name has-text-weight-semibold';
  pick.dataset.pick = name;
  pick.textContent = name;
  row.querySelector('label').replaceWith(pick);

  row.prepend(createCell('standing-rank'));
  row
    .querySelector('input')
    .before(
      createCell('standing-last is-size-7'),
      createCell('standing-total has-text-weight-bold'),
    );
}

/** The column titles over merged rows. */
export function createHeadings() {
  const row = document.createElement('div');
  row.className = 'round-row round-headings is-size-7';
  row.innerHTML = `
    <span class="standing-rank">#</span>
    <span class="round-name">Lowest wins</span>
    <span class="standing-last">Last</span>
    <span class="standing-total">Total</span>
    <span class="round-score-heading">Score</span>
  `;

  return row;
}

function createCell(className) {
  const cell = document.createElement('span');
  cell.className = className;
  return cell;
}
