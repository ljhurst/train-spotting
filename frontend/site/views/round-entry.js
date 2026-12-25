import { render } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { phase } from '../game/game.js';
import { isRoundSaved, ROUNDS, savedRounds } from '../game/rounds.js';
import { standings } from '../game/standings.js';
import { wideScreen } from './breakpoint.js';
import { scorecardHeadings, scorecardRow } from './scorecard-row.js';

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

  let game = { started: false, players: [] };
  let players = game.players;
  // Which round is being looked at, or null to follow the one being played.
  let viewing = null;
  // The names in the order their rows are shown, and what that order was for.
  let order = [];
  let orderedFor = '';
  let picked = null;
  // Numbers typed for the round being played, by name, until it is saved.
  const draft = new Map();

  previous.addEventListener('click', () => goTo(index() - 1));
  next.addEventListener('click', () => goTo(index() + 1));

  save.addEventListener('click', () => {
    if (isRoundSaved(players, index())) {
      goTo(null);
      return;
    }

    const entered = new Map(
      inputs().map((input) => [input.dataset.name, Number(input.value)]),
    );
    viewing = null;
    draft.clear();
    onSave(entered);
    moveOn();
  });

  scores.addEventListener('input', ({ target }) => {
    target.value = target.value.replace(/\D/g, '');
    if (!isRoundSaved(players, index())) {
      draft.set(target.dataset.name, target.value);
    }
    updateBar();
  });

  scores.addEventListener('change', ({ target }) => {
    if (!isRoundSaved(players, index())) {
      return;
    }

    // An emptied box is drawn again with the score it had.
    if (target.value === '') {
      drawRows();
      return;
    }
    onEdit(target.dataset.name, ROUNDS[index()], Number(target.value));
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
    show(nextGame) {
      game = nextGame;
      players = game.players;
      for (const name of draft.keys()) {
        if (!players.some((player) => player.name === name)) {
          draft.delete(name);
        }
      }
      draw();
    },

    goTo,

    markPicked(name) {
      picked = name;
      drawRows();
    },

    reset() {
      viewing = null;
      orderedFor = '';
      draft.clear();
    },
  };

  function goTo(round) {
    viewing = round;
    draw();
  }

  function index() {
    return viewing ?? Math.min(savedRounds(players), ROUNDS.length - 1);
  }

  function inputs() {
    return [...scores.querySelectorAll('input')];
  }

  function draw() {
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

    drawRows();
    updateBar();
  }

  function drawRows() {
    const saved = savedRounds(players);
    const round = index();
    // Once finished, the standings have a card of their own.
    const merged = wideScreen.matches && phase(game) !== 'finished';
    reorder(round, saved, merged);

    const ranked = new Map(standings(players).map((row) => [row.name, row]));
    const rows = order.map((name) =>
      players.find((player) => player.name === name),
    );

    render(
      [
        merged && saved > 0 ? scorecardHeadings() : '',
        repeat(
          rows,
          ({ name }) => name,
          (player, position) =>
            scorecardRow({
              player,
              position,
              score: boxValue(player, round, saved),
              standing: merged
                ? standingText(ranked.get(player.name), saved)
                : undefined,
              picked,
              onPickName,
            }),
        ),
      ],
      scores,
    );
  }

  // Sorted only when the round or the players change, so no row moves under a
  // typing hand.
  function reorder(round, saved, merged) {
    const key = JSON.stringify([
      round,
      round < saved,
      merged,
      saved > 0,
      players.map(({ name }) => name),
    ]);
    if (key === orderedFor) {
      return;
    }

    orderedFor = key;
    order = (merged ? standings(players) : players).map(({ name }) => name);
  }

  function boxValue({ name, rounds }, round, saved) {
    const typed = round < saved ? undefined : draft.get(name);

    return String(typed ?? rounds[ROUNDS[round]] ?? '');
  }

  // Shows the leaders after a save, or readies the next round where they are
  // already in view.
  function moveOn() {
    if (phase(game) === 'finished') {
      window.scrollTo(0, 0);
    } else if (wideScreen.matches) {
      inputs()[0]?.focus();
    } else {
      document
        .getElementById('standings')
        .scrollIntoView({ behavior: 'smooth' });
    }
  }

  function updateBar() {
    const saved = savedRounds(players);
    const round = index();
    const finished = phase(game) === 'finished';

    bar.hidden = finished;
    if (finished) {
      return;
    }

    if (isRoundSaved(players, round)) {
      save.textContent = `Back to double ${ROUNDS[saved]}`;
      save.disabled = false;
      return;
    }

    save.textContent =
      round === ROUNDS.length - 1 ? 'Finish game' : `Save round ${round + 1}`;
    save.disabled = inputs().some((input) => input.value === '');
  }
}

function standingText({ rank, last, total }, saved) {
  return saved > 0
    ? { rank, last: `+${last}`, total }
    : { rank: '', last: '', total: '' };
}
