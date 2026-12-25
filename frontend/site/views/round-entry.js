import { isFinished, ROUNDS, savedRounds } from '../scores/rounds.js';
import { trainImage } from '../trains.js';

/**
 * One round's score boxes and the button that saves them. `onSave` gets a whole
 * round; `onEdit` gets one corrected score in a round already saved.
 */
export function createRoundEntry({ onSave, onEdit }) {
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
    updateBar();
  }

  // Rebuilding the rows drops focus, so only do it when they would differ.
  function renderRows(round, saved) {
    const key = JSON.stringify([
      round,
      round < saved,
      players.map(({ name, color }) => [name, color]),
    ]);
    if (key === shown) {
      return;
    }

    shown = key;

    scores.replaceChildren(
      ...players.map((player, position) => {
        const row = createRow(player, position);
        const input = row.querySelector('input');
        const typed = round < saved ? undefined : draft.get(player.name);
        input.value = typed ?? player.rounds[ROUNDS[round]] ?? '';
        return row;
      }),
    );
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

function createRow({ name, color }, position) {
  const row = document.createElement('div');
  row.className = 'round-row';
  row.innerHTML = `
    <figure class="image is-32x32"><img class="is-rounded" src="${trainImage(color)}" alt="${color} train"></figure>
    <label class="round-name has-text-weight-semibold" for="score-${position}"></label>
    <input id="score-${position}" class="input round-score" type="text" inputmode="numeric" enterkeyhint="next" maxlength="3" autocomplete="off">
  `;
  row.querySelector('label').textContent = name;
  row.querySelector('input').dataset.name = name;

  return row;
}
