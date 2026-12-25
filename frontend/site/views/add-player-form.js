import { html, render } from 'lit-html';
import { getPlayerNameError } from '../game/players.js';
import { TRAINS, trainImage } from '../trains.js';

/**
 * Calls `onAdd` with a name and train color once both are valid. `show` marks the
 * trains the given players have taken.
 */
export function createAddPlayerForm({ getPlayers, onAdd }) {
  const form = document.getElementById('form-add-player');
  const nameInput = document.getElementById('input-add-player');
  const picker = document.getElementById('train-picker');
  const addButton = document.getElementById('btn-add-player');

  drawSwatches([]);
  const radios = [...picker.querySelectorAll('input')];

  nameInput.addEventListener('input', () => nameInput.setCustomValidity(''));
  picker.addEventListener('change', () => {
    for (const radio of radios) {
      radio.setCustomValidity('');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();

    const nameError = getPlayerNameError(name, getPlayers());
    nameInput.setCustomValidity(nameError);
    if (nameError) {
      nameInput.reportValidity();
      return;
    }

    const chosen = radios.find((radio) => radio.checked && !radio.disabled);
    if (!chosen) {
      const free = radios.find((radio) => !radio.disabled);
      free?.setCustomValidity('Pick a train color');
      free?.reportValidity();
      return;
    }

    form.reset();
    onAdd(name, chosen.value);
  });

  return {
    show({ players }) {
      drawSwatches(players.map(({ color }) => color));
      for (const radio of radios) {
        radio.checked &&= !radio.disabled;
      }
      addButton.disabled = radios.every((radio) => radio.disabled);
    },
  };

  function drawSwatches(taken) {
    render(
      TRAINS.map(({ id }) => swatch(id, taken.includes(id))),
      picker,
    );
  }
}

function swatch(id, taken) {
  return html`
    <label class="swatch">
      <input type="radio" name="train" value=${id} aria-label="${id} train" ?disabled=${taken}>
      <img src=${trainImage(id)} alt="">
    </label>`;
}
