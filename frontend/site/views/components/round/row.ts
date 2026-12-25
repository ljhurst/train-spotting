import { html, nothing } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import type { Player } from '../../../game/types.ts';
import { playerLine } from '../player-line.ts';

type StandingCells = {
  rank: number | string;
  last: string;
  total: number | string;
};

/**
 * A player's score box. Given their `standing`, the row also shows it, and the
 * name becomes a button that picks out their line in the graph.
 */
export function scorecardRow({
  player: { name, color },
  position,
  score,
  standing,
  picked,
  onPickName,
}: {
  player: Player;
  position: number;
  score: string;
  standing?: StandingCells;
  picked: string | null;
  onPickName: (name: string) => void;
}) {
  const id = `score-${position}`;
  const nameCell = standing
    ? html`<button type="button" tabindex="-1" class="player-name is-plain has-text-weight-semibold" data-pick=${name} aria-pressed=${String(name === picked)} @click=${() => onPickName(name)}>${name}</button>`
    : html`<label class="player-name has-text-weight-semibold" for=${id}>${name}</label>`;
  const stats = standing
    ? html`
        <span class="standing-last is-size-7">${standing.last}</span>
        <span class="standing-total has-text-weight-bold">${standing.total}</span>`
    : nothing;

  return html`<div class="round-row player-line">${playerLine({
    color,
    leading: standing
      ? html`<span class="standing-rank">${standing.rank}</span>`
      : nothing,
    name: nameCell,
    trailing: html`${stats}
      <input id=${id} class="input round-score" type="text" inputmode="numeric" enterkeyhint="next" maxlength="3" autocomplete="off" data-name=${name} aria-label=${standing ? `${name} score` : nothing} .value=${live(score)}>`,
  })}</div>`;
}

/** The column titles over rows that show standings. */
export function scorecardHeadings() {
  return html`<div class="round-row player-line is-size-7">
    <span class="standing-rank">#</span>
    <span class="player-name">Lowest wins</span>
    <span class="standing-last">Last</span>
    <span class="standing-total">Total</span>
    <span class="round-score-heading">Score</span>
  </div>`;
}
