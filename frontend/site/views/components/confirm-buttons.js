import { html } from 'lit-html';

/**
 * A row of buttons answering "are you sure?", with Cancel always first.
 * `onChoose` gets the value of the one pressed, 'cancel' included.
 */
export function confirmButtons({ choices, onChoose, size = '' }) {
  const all = [{ value: 'cancel', label: 'Cancel' }, ...choices];

  return html`<div class="buttons is-centered confirm-buttons">${all.map(
    ({ value, label, style = '' }) =>
      html`<button type="button" class="button ${style} ${size}" data-choice=${value} @click=${() => onChoose(value)}>${label}</button>`,
  )}</div>`;
}
