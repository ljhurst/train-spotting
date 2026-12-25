import { ROUNDS, savedRounds } from '../../game/rounds.js';
import { standings } from '../../game/standings.js';

/**
 * What the round card remembers between draws: which round is being looked at,
 * the numbers typed but not yet saved, and the order of the rows.
 */
export function createRoundState() {
  // The saved round being looked at, or null to follow the one being played.
  let viewing = null;
  // Numbers typed for the round being played, by name.
  const draft = new Map();
  // The names in the order their rows are shown, and what that order was for.
  let order = [];
  let orderedFor = '';

  return {
    index,
    value,

    type(name, text) {
      draft.set(name, text);
    },

    /** Whether every player has a number in their box. */
    isComplete(players) {
      return players.every(({ name }) => value(players, name) !== '');
    },

    /** The numbers in the boxes, by name. */
    scores(players) {
      return new Map(
        players.map(({ name }) => [name, Number(value(players, name))]),
      );
    },

    /**
     * The players in row order, by standing if `ranked`. Sorted only when the
     * round or the players change, so no row moves under a typing hand.
     */
    rows(players, { ranked }) {
      const saved = savedRounds(players);
      const round = index(players);
      const key = JSON.stringify([
        round,
        round < saved,
        ranked,
        saved > 0,
        players.map(({ name }) => name),
      ]);
      if (key !== orderedFor) {
        orderedFor = key;
        order = (ranked ? standings(players) : players).map(({ name }) => name);
      }

      return order.map((name) => players.find((p) => p.name === name));
    },

    /** Looks at a saved round, or with null goes back to the one being played. */
    show(round) {
      viewing = round;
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

  function index(players) {
    const saved = savedRounds(players);

    return viewing !== null && viewing < saved
      ? viewing
      : Math.min(saved, ROUNDS.length - 1);
  }

  // What the player's box holds for the round being looked at.
  function value(players, name) {
    const round = index(players);
    const typed = round < savedRounds(players) ? undefined : draft.get(name);
    const { rounds } = players.find((player) => player.name === name);

    return String(typed ?? rounds[ROUNDS[round]] ?? '');
  }
}
