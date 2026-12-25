import { getPlayerNameError } from '../scores/players.js';

/** Calls `onAdd` with a name and train color once both are valid. */
export function createAddPlayerForm({ getPlayers, onAdd }) {
  const nameInput = document.getElementById('input-add-player');
  const colorSelect = document.getElementById('select-player-color');

  nameInput.addEventListener('input', () => nameInput.setCustomValidity(''));
  colorSelect.addEventListener('change', () =>
    colorSelect.setCustomValidity(''),
  );

  document.getElementById('btn-add-player').addEventListener('click', () => {
    const name = nameInput.value.trim();

    const nameError = getPlayerNameError(name, getPlayers());
    nameInput.setCustomValidity(nameError);
    if (nameError) {
      nameInput.reportValidity();
      return;
    }

    const color = colorSelect.value;
    if (!color) {
      colorSelect.setCustomValidity('Pick a train color');
      colorSelect.reportValidity();
      return;
    }

    nameInput.value = '';
    colorSelect.value = '';

    onAdd(name, color);
  });
}
