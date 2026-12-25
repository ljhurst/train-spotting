/** The train sets in the box. White is drawn gray so its line shows. */
export const TRAINS = [
  { id: 'red', hex: '#df4933' },
  { id: 'orange', hex: '#ff8c00' },
  { id: 'yellow', hex: '#fdd949' },
  { id: 'green', hex: '#008000' },
  { id: 'blue', hex: '#4169e1' },
  { id: 'purple', hex: '#800080' },
  { id: 'brown', hex: '#8b4513' },
  { id: 'pink', hex: '#ff1493' },
  { id: 'white', hex: '#b5b5b5' },
] as const;

export type TrainId = (typeof TRAINS)[number]['id'];

export function trainColor(id: TrainId) {
  return TRAINS.find((train) => train.id === id)?.hex;
}

export function trainImage(id: TrainId) {
  return `/assets/${id}-train.jpg`;
}
