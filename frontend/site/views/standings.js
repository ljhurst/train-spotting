import { savedRounds } from '../scores/rounds.js';
import { standings } from '../scores/standings.js';
import { trainImage } from '../trains.js';

/** The ranked players. `onPick` gets the tapped name, or null when untapped. */
export function createStandings({ onPick }) {
  const section = document.getElementById('standings');
  const list = document.getElementById('standing-rows');

  let picked = null;

  list.addEventListener('click', (event) => {
    const row = event.target.closest('button');
    if (row) {
      toggle(row.dataset.name);
    }
  });

  return {
    show(players) {
      section.hidden = savedRounds(players) === 0;
      list.replaceChildren(...standings(players).map(createRow));
      markPicked();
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
    markPicked();
    onPick(name);
  }

  // Updated in place so a tapped row keeps keyboard focus.
  function markPicked() {
    for (const row of list.children) {
      row.setAttribute('aria-pressed', String(row.dataset.name === picked));
    }
  }
}

function createRow({ rank, name, color, last, total }) {
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'standing-row';
  row.dataset.name = name;
  row.innerHTML = `
    <span class="standing-rank">${rank}</span>
    <span class="image is-32x32"><img class="is-rounded" src="${trainImage(color)}" alt="${color} train"></span>
    <span class="standing-name has-text-weight-semibold"></span>
    <span class="standing-last is-size-7">+${last}</span>
    <span class="standing-total has-text-weight-bold">${total}</span>
  `;
  row.querySelector('.standing-name').textContent = name;

  return row;
}
