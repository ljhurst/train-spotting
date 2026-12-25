/** Enter and Tab from a score box move down the boxes, then to Save. */
export function moveDown(event: KeyboardEvent) {
  const scores = event.currentTarget as HTMLElement;
  const boxes = [...scores.querySelectorAll('input')];
  const following = boxes[boxes.indexOf(event.target as HTMLInputElement) + 1];
  const save = document.getElementById(
    'btn-save-round',
  ) as HTMLButtonElement | null;

  if (event.key === 'Enter') {
    event.preventDefault();
    (following ?? save)?.focus();
  } else if (event.key === 'Tab' && !event.shiftKey && !following) {
    // The save button sits after other sections, so send Tab straight to it.
    if (save && !save.disabled) {
      event.preventDefault();
      save.focus();
    }
  }
}
