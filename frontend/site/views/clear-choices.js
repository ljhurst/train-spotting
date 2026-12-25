/**
 * Wires a confirmation's three buttons. `onClear` is told whether the players
 * stay.
 */
export function createClearChoices(container, { onCancel, onClear }) {
  container.addEventListener('click', (event) => {
    const choice = event.target.closest('button')?.dataset.clear;
    if (choice === 'cancel') {
      onCancel();
    } else if (choice) {
      onClear({ keepPlayers: choice === 'scores' });
    }
  });
}
