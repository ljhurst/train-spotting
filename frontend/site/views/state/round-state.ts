import { doubles, savedRounds } from '../../game/rounds.ts';
import { standings } from '../../game/standings.ts';
import type { Game, Scores } from '../../game/types.ts';

export type RoundState = ReturnType<typeof createRoundState>;

/**
 * What the round card remembers between draws: which round is being looked at,
 * the numbers typed but not yet saved, and the order of the rows.
 */
export function createRoundState() {
  // The saved round being looked at, or null to follow the one being played.
  let viewing: number | null = null;
  // Numbers typed for the round being played, by name.
  const draft = new Map<string, string>();
  // The names in the order their rows are shown, and what that order was for.
  let order: string[] = [];
  let orderedFor = '';

  return {
    index,
    value,

    type(name: string, text: string) {
      draft.set(name, text);
    },

    /** Whether every player has a number in their box. */
    isComplete(game: Game) {
      return game.players.every(({ name }) => value(game, name) !== '');
    },

    /** The numbers in the boxes, by name. */
    scores(game: Game): Scores {
      return new Map(
        game.players.map(({ name }) => [name, Number(value(game, name))]),
      );
    },

    /**
     * The players in row order, by standing if `ranked`. Sorted only when the
     * round or the players change, so no row moves under a typing hand.
     */
    rows(game: Game, { ranked }: { ranked: boolean }) {
      const { players } = game;
      const saved = savedRounds(players);
      const round = index(game);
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

      return order.flatMap((name) => players.filter((p) => p.name === name));
    },

    /** Looks at a saved round, or with null goes back to the one being played. */
    show(round: number | null) {
      viewing = round;
    },

    forget(name: string) {
      draft.delete(name);
    },

    reset() {
      viewing = null;
      orderedFor = '';
      draft.clear();
    },
  };

  function index({ startingDouble, players }: Game) {
    const saved = savedRounds(players);

    return viewing !== null && viewing < saved
      ? viewing
      : Math.min(saved, doubles(startingDouble).length - 1);
  }

  // What the player's box holds for the round being looked at.
  function value(game: Game, name: string) {
    const { players } = game;
    const round = index(game);
    const typed = round < savedRounds(players) ? undefined : draft.get(name);
    const player = players.find((p) => p.name === name);

    return String(typed ?? player?.scores[round] ?? '');
  }
}
