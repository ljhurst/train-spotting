import type { TrainId } from '../trains.ts';

/** `scores` holds the points for each saved round, in the order played. */
export type Player = {
  name: string;
  color: TrainId;
  scores: number[];
};

export type Game = { started: boolean; players: Player[] };

export type Phase = 'setup' | 'play' | 'finished';

/** Each player's score for one round, by name. */
export type Scores = Map<string, number>;

/** What a game keeps when it is cleared. */
export type ClearChoice = { keepPlayers: boolean };
