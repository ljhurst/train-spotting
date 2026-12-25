import { isFinished, ROUNDS, savedRounds } from '../scores/rounds.js';
import { standings } from '../scores/standings.js';
import { trainImage } from '../trains.js';
import { wideScreen } from './breakpoint.js';

/**
 * One round's score boxes and the button that saves them. `onSave` gets a whole
 * round; `onEdit` gets one corrected score in a round already saved. On a wide
 * screen the rows also carry the standings, and `onPickName` gets a tapped name.
 */
export function createRoundEntry({ onSave, onEdit, onPickName }) {
  const card = document.getElementById('round-entry');
  const scores = document.getElementById('round-scores');
  const previous = document.getElementById('btn-previous-round');
  const next = document.getElementById('btn-next-round');
  const bar = document.getElementById('round-bar');
  const save = document.getElementById('btn-save-round');

  let players = [];
  // Which round is being looked at, or null to follow the one being played.
  let viewing = null;
  let shown = '';
  let picked = null;
  // Numbers typed for the round being played, by name, until it is saved.
  const draft = new Map();

  previous.addEventListener('click', () => goTo(index() - 1));
  next.addEventListener('click', () => goTo(index() + 1));

  save.addEventListener('click', () => {
    if (index() < savedRounds(players)) {
      goTo(null);
      return;
    }

    const round = ROUNDS[index()];
    const entered = new Map(
      inputs().map((input) => [input.dataset.name, Number(input.value)]),
    );
    viewing = null;
    draft.clear();
    onSave(round, entered);
  });

  scores.addEventListener('click', ({ target }) => {
    const name = target.closest('button')?.dataset.pick;
    if (name !== undefined) {
      onPickName(name);
    }
  });

  scores.addEventListener('input', ({ target }) => {
    target.value = target.value.replace(/\D/g, '');
    if (index() >= savedRounds(players)) {
      draft.set(target.dataset.name, target.value);
    }
    updateBar();
  });

  scores.addEventListener('change', ({ target }) => {
    if (index() >= savedRounds(players)) {
      return;
    }

    const round = ROUNDS[index()];
    const { name } = target.dataset;
    if (target.value === '') {
      target.value = players.find((p) => p.name === name).rounds[round];
      return;
    }
    onEdit(name, round, Number(target.value));
  });

  scores.addEventListener('keydown', (event) => {
    const boxes = inputs();
    const following = boxes[boxes.indexOf(event.target) + 1];
    if (event.key === 'Enter') {
      event.preventDefault();
      (following ?? save).focus();
    } else if (event.key === 'Tab' && !event.shiftKey && !following) {
      // The save button sits after other sections, so send Tab straight to it.
      if (!save.disabled && !bar.hidden) {
        event.preventDefault();
        save.focus();
      }
    }
  });

  return {
    show(nextPlayers) {
      players = nextPlayers;
      for (const name of draft.keys()) {
        if (!players.some((player) => player.name === name)) {
          draft.delete(name);
        }
      }
      render();
    },

    goTo,

    markPicked(name) {
      picked = name;
      showPicked();
    },

    focusFirst() {
      inputs()[0]?.focus();
    },

    reset() {
      viewing = null;
      shown = '';
      draft.clear();
    },
  };

  function goTo(round) {
    viewing = round;
    render();
  }

  function index() {
    return viewing ?? Math.min(savedRounds(players), ROUNDS.length - 1);
  }

  function inputs() {
    return [...scores.querySelectorAll('input')];
  }

  function render() {
    const saved = savedRounds(players);
    if (viewing >= saved) {
      viewing = null;
    }
    const round = index();

    card.hidden = players.length === 0;
    document.getElementById('round-tile').src =
      `/assets/double-${ROUNDS[round]}.jpg`;
    document.getElementById('round-tile').alt = `double ${ROUNDS[round]}`;
    document.getElementById('round-number').textContent =
      `Round ${round + 1} of ${ROUNDS.length}`;
    previous.disabled = round === 0;
    next.disabled = round >= saved || round === ROUNDS.length - 1;

    renderRows(round, saved);
    if (isMerged()) {
      showStandings(saved);
    }
    updateBar();
  }

  function isMerged() {
    return wideScreen.matches && !isFinished(players);
  }

  // Rebuilding the rows drops focus, so only do it when they would differ.
  function renderRows(round, saved) {
    const key = JSON.stringify([
      round,
      round < saved,
      isMerged(),
      saved > 0,
      players.map(({ name, color }) => [name, color]),
    ]);
    if (key === shown) {
      return;
    }

    shown = key;

    const merged = isMerged();
    const rows = ordered(merged).map((player, position) => {
      const row = createRow(player, position, merged);
      const input = row.querySelector('input');
      const typed = round < saved ? undefined : draft.get(player.name);
      input.value = typed ?? player.rounds[ROUNDS[round]] ?? '';
      return row;
    });
    if (merged && saved > 0) {
      rows.unshift(createHeadings());
    }
    scores.replaceChildren(...rows);
  }

  // Sorted only when the rows are rebuilt, so none move under a typing hand.
  function ordered(merged) {
    if (!merged) {
      return players;
    }

    return standings(players).map(({ name }) =>
      players.find((player) => player.name === name),
    );
  }

  function showStandings(saved) {
    for (const { name, rank, last, total } of standings(players)) {
      const row = inputs()
        .find((input) => input.dataset.name === name)
        .closest('.round-row');
      const texts = saved > 0 ? [rank, `+${last}`, total] : ['', '', ''];
      const cells = ['.standing-rank', '.standing-last', '.standing-total'];
      for (const [i, cell] of cells.entries()) {
        row.querySelector(cell).textContent = texts[i];
      }
    }
    showPicked();
  }

  function showPicked() {
    for (const button of scores.querySelectorAll('button[data-pick]')) {
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.pick === picked),
      );
    }
  }

  function updateBar() {
    const saved = savedRounds(players);
    const round = index();
    const finished = isFinished(players);

    bar.hidden = finished;
    if (finished) {
      return;
    }

    if (round < saved) {
      save.textContent = `Back to double ${ROUNDS[saved]}`;
      save.disabled = false;
      return;
    }

    save.textContent =
      round === ROUNDS.length - 1 ? 'Finish game' : `Save round ${round + 1}`;
    save.disabled = inputs().some((input) => input.value === '');
  }
}

function createRow({ name, color }, position, merged) {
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

function createHeadings() {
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
