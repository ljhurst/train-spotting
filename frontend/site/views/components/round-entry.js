import './round-entry.css';
import { html, nothing } from 'lit-html';
import { repeat } from 'lit-html/directives/repeat.js';
import { phase } from '../../game/game.js';
import { isRoundSaved, ROUNDS, savedRounds } from '../../game/rounds.js';
import { standings } from '../../game/standings.js';
import { wideScreen } from '../breakpoint.js';
import { scorecardHeadings, scorecardRow } from './scorecard-row.js';

/**
 * One round's score boxes and the button that saves them. `onSave` gets a whole
 * round; `onEdit` gets one corrected score in a round already saved. On a wide
 * screen the rows also carry the standings, and `onPickName` gets a tapped name.
 * `onShowLeaders` is called after a save that leaves them out of view.
 */
export function createRoundEntry({
  onSave,
  onEdit,
  onPickName,
  onShowLeaders,
  redraw,
}) {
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

  return {
    view(nextGame) {
      game = nextGame;
      players = game.players;
      if (viewing >= savedRounds(players)) {
        viewing = null;
      }

      return card();
    },

    /** The button under the round last given to `view`. */
    bar() {
      const round = index();
      const saved = isRoundSaved(players, round);
      const label =
        round === ROUNDS.length - 1 ? 'Finish game' : `Save round ${round + 1}`;

      return html`<div id="round-bar" class="bottom-bar">
        <button id="btn-save-round" type="button" class="button is-link is-medium" ?disabled=${!saved && isMissingScores()} @click=${saveRound}>${saved ? `Back to double ${ROUNDS[savedRounds(players)]}` : label}</button>
      </div>`;
    },

    /** Goes to a saved round and scrolls to it, opening the section around it. */
    reveal(round) {
      goTo(round);
      const element = document.getElementById('round-entry');
      const section = element.closest('details');
      if (section) {
        section.open = true;
      }
      element.scrollIntoView();
    },

    markPicked(name) {
      picked = name;
    },

    forget(name) {
      draft.delete(name);
    },

    reset() {
      viewing = null;
      orderedFor = '';
      draft.clear();
    },
  };

  function card() {
    const saved = savedRounds(players);
    const round = index();
    // Once finished, the standings have a card of their own.
    const merged = wideScreen.matches && phase(game) !== 'finished';
    reorder(round, saved, merged);

    const ranked = new Map(standings(players).map((row) => [row.name, row]));
    const rows = order.map((name) =>
      players.find((player) => player.name === name),
    );

    return html`<div id="round-entry" class="box round-card">
      <div class="round-nav">
        <button id="btn-previous-round" type="button" class="button is-medium" aria-label="Previous round" ?disabled=${round === 0} @click=${() => goTo(index() - 1)}>&lsaquo;</button>
        <div class="has-text-centered">
          <img id="round-tile" class="round-tile" src="/assets/double-${ROUNDS[round]}.jpg" alt="double ${ROUNDS[round]}">
          <p id="round-number" class="is-size-7 mt-1">Round ${round + 1} of ${ROUNDS.length}</p>
        </div>
        <button id="btn-next-round" type="button" class="button is-medium" aria-label="Next round" ?disabled=${round >= saved || round === ROUNDS.length - 1} @click=${() => goTo(index() + 1)}>&rsaquo;</button>
      </div>
      <div id="round-scores" @input=${type} @change=${correct} @keydown=${moveDown}>
        ${merged && saved > 0 ? scorecardHeadings() : nothing}
        ${repeat(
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
        )}
      </div>
    </div>`;
  }

  function goTo(round) {
    viewing = round;
    redraw();
  }

  function index() {
    return viewing ?? Math.min(savedRounds(players), ROUNDS.length - 1);
  }

  function isMissingScores() {
    const round = index();
    const saved = savedRounds(players);

    return players.some((player) => boxValue(player, round, saved) === '');
  }

  function saveRound() {
    if (isRoundSaved(players, index())) {
      goTo(null);
      return;
    }

    const round = index();
    const saved = savedRounds(players);
    const entered = new Map(
      players.map((player) => [
        player.name,
        Number(boxValue(player, round, saved)),
      ]),
    );
    viewing = null;
    draft.clear();
    onSave(entered);
    moveOn();
  }

  // A saved round is left alone until the change is committed, or a redraw would
  // put the old score back mid-typing.
  function type({ target }) {
    target.value = target.value.replace(/\D/g, '');
    if (!isRoundSaved(players, index())) {
      draft.set(target.dataset.name, target.value);
      redraw();
    }
  }

  function correct({ target }) {
    if (!isRoundSaved(players, index())) {
      return;
    }

    // An emptied box is drawn again with the score it had.
    if (target.value === '') {
      redraw();
      return;
    }
    onEdit(target.dataset.name, ROUNDS[index()], Number(target.value));
  }

  function moveDown(event) {
    const boxes = [...event.currentTarget.querySelectorAll('input')];
    const following = boxes[boxes.indexOf(event.target) + 1];
    const save = document.getElementById('btn-save-round');
    if (event.key === 'Enter') {
      event.preventDefault();
      (following ?? save)?.focus();
    } else if (event.key === 'Tab' && !event.shiftKey && !following) {
      // The save button sits after other sections, so send Tab straight to it.
      if (save && !save.disabled) {
        event.preventDefault();
        save.focus();
      }
    }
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
      document.querySelector('#round-scores input')?.focus();
    } else {
      onShowLeaders();
    }
  }
}

function standingText({ rank, last, total }, saved) {
  return saved > 0
    ? { rank, last: `+${last}`, total }
    : { rank: '', last: '', total: '' };
}
