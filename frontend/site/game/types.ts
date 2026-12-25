import type { TrainId } from '../trains.ts';

/** `rounds` holds each scored round's points, keyed by the domino played. */
export type Player = {
  name: string;
  color: TrainId;
  rounds: Record<number, number>;
};

export type Game = { started: boolean; players: Player[] };

export type Phase = 'setup' | 'play' | 'finished';

/** Each player's score for one round, by name. */
export type Scores = Map<string, number>;

/** What a game keeps when it is cleared. */
export type ClearChoice = { keepPlayers: boolean };
