import type { TrainId } from '../../trains.ts';
import './player-line.css';
import { html, nothing } from 'lit-html';
import { trainImage } from '../../trains.ts';

/**
 * The inside of a row about one player: their train and name, with anything that
 * goes before or after. The row itself takes the `player-line` class.
 */
export function playerLine({
  color,
  leading = nothing,
  name,
  trailing = nothing,
}: {
  color: TrainId;
  leading?: unknown;
  name: unknown;
  trailing?: unknown;
}) {
  return html`${leading}
    <span class="image is-32x32"><img class="is-rounded" src=${trainImage(color)} alt="${color} train"></span>
    ${name}${trailing}`;
}
