import type { Game, Player } from '../../game/types.ts';
import './add-player-form.css';
import { html } from 'lit-html';
import { getPlayerNameError } from '../../game/players.ts';
import { TRAINS, type TrainId, trainImage } from '../../trains.ts';

/**
 * Calls `onAdd` with a name and train color once both are valid. The trains the
 * game's players have taken are disabled.
 */
export function createAddPlayerForm({
  getPlayers,
  onAdd,
}: {
  getPlayers: () => Player[];
  onAdd: (name: string, color: TrainId) => void;
}) {
  return {
    view({ players }: Game) {
      const taken = players.map(({ color }) => color);

      return html`<form id="form-add-player" novalidate @submit=${submit}>
        <div class="field">
          <label class="label" for="input-add-player">Name</label>
          <div class="control">
            <input id="input-add-player" class="input is-medium" type="text" autocomplete="off" @input=${clearNameError}>
          </div>
        </div>
        <fieldset class="field">
          <legend class="label">Pick a train</legend>
          <div id="train-picker" class="swatches" @change=${clearTrainError}>
            ${TRAINS.map(({ id }) => swatch(id, taken.includes(id)))}
          </div>
        </fieldset>
        <button id="btn-add-player" type="submit" class="button is-link is-outlined is-medium is-fullwidth" ?disabled=${TRAINS.every(({ id }) => taken.includes(id))}>Add player</button>
      </form>`;
    },
  };

  function submit(event: Event) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const nameInput = form.querySelector(
      '#input-add-player',
    ) as HTMLInputElement;
    const name = nameInput.value.trim();

    const nameError = getPlayerNameError(name, getPlayers());
    nameInput.setCustomValidity(nameError);
    if (nameError) {
      nameInput.reportValidity();
      return;
    }

    const radios = [
      ...form.querySelectorAll<HTMLInputElement>('input[name="train"]'),
    ];
    const chosen = radios.find((radio) => radio.checked && !radio.disabled);
    if (!chosen) {
      const free = radios.find((radio) => !radio.disabled);
      free?.setCustomValidity('Pick a train color');
      free?.reportValidity();
      return;
    }

    form.reset();
    onAdd(name, chosen.value as TrainId);
    nameInput.focus();
  }
}

function clearNameError({ target }: Event) {
  (target as HTMLInputElement).setCustomValidity('');
}

function clearTrainError({ currentTarget }: Event) {
  const picker = currentTarget as HTMLElement;
  for (const radio of picker.querySelectorAll('input')) {
    radio.setCustomValidity('');
  }
}

function swatch(id: TrainId, taken: boolean) {
  return html`
    <label class="swatch">
      <input type="radio" name="train" value=${id} aria-label="${id} train" ?disabled=${taken}>
      <img src=${trainImage(id)} alt="">
    </label>`;
}
