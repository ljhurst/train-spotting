import { html } from 'lit-html';
import { doubles } from '../../game/rounds.ts';
import { biggestBlowUp, standings } from '../../game/standings.ts';
import type { Game } from '../../game/types.ts';

const names = new Intl.ListFormat('en-GB', { type: 'conjunction' });

/** Who won a finished game, and the biggest blow-up along the way. */
export function winner({ startingDouble, players }: Game) {
  const winners = standings(players).filter(({ rank }) => rank === 1);
  const verb = winners.length === 1 ? 'wins' : 'tie';
  const { name, round, score } = biggestBlowUp(players);

  return html`<div id="winner" class="block">
    <div class="notification is-success has-text-centered round-card">
      <p id="winner-name" class="title is-4 mb-1">${names.format(winners.map((w) => w.name))} ${verb}</p>
      <p id="winner-total">${winners[0].total} points</p>
    </div>
    <p id="blow-up" class="has-text-centered">Biggest blow-up: ${name}, +${score} on double ${doubles(startingDouble)[round]}</p>
  </div>`;
}
