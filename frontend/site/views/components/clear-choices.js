/**
 * The click handler for a confirmation's three buttons. `onClear` is told whether
 * the players stay.
 */
export function clearChoice({ onCancel, onClear }) {
  return ({ target }) => {
    const choice = target.closest('button')?.dataset.clear;
    if (choice === 'cancel') {
      onCancel();
    } else if (choice) {
      onClear({ keepPlayers: choice === 'scores' });
    }
  };
}
