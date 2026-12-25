import type { StartingDouble } from '../game/types.ts';
import type { createGraph } from '../graph/chart.ts';
import type { createAddPlayerForm } from './components/add-player-form.ts';
import type { createFinalBar } from './components/final-bar.ts';
import type { createGameOptions } from './components/game-options.ts';
import type { createPlayerList } from './components/player-list.ts';
import type { createRoundBar } from './components/round/bar.ts';
import type { createRoundCard } from './components/round/card.ts';
import type { createRoundSheet } from './components/round-sheet.ts';
import type { createStandings } from './components/standings.ts';

export type Graph = ReturnType<typeof createGraph>;

/** Everything a screen is drawn from, besides the game. */
export type Views = {
  card: ReturnType<typeof createRoundCard>;
  bar: ReturnType<typeof createRoundBar>;
  sheet: ReturnType<typeof createRoundSheet>;
  ranking: ReturnType<typeof createStandings>;
  form: ReturnType<typeof createAddPlayerForm>;
  list: ReturnType<typeof createPlayerList>;
  finalBar: ReturnType<typeof createFinalBar>;
  options: ReturnType<typeof createGameOptions>;
  graph: Graph;
  onChooseLength: (startingDouble: StartingDouble) => void;
  onPlay: () => void;
};
