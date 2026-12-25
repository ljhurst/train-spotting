/** Enter and Tab from a score box move down the boxes, then to Save. */
export function moveDown(event) {
  const boxes = [...event.currentTarget.querySelectorAll('input')];
  const following = boxes[boxes.indexOf(event.target) + 1];
  const save = document.getElementById('btn-save-round');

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
