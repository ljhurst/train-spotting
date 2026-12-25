import './confirm-buttons.css';
import { html, nothing } from 'lit-html';

/**
 * A row of buttons answering "are you sure?", with Cancel always first.
 * `onChoose` gets the value of the one pressed, 'cancel' included. `layout` is
 * the classes that place the row, by default centered and stacked on a phone.
 */
export function confirmButtons({
  choices,
  onChoose,
  size = '',
  layout = 'is-centered confirm-buttons',
}) {
  const all = [{ value: 'cancel', label: 'Cancel' }, ...choices];

  return html`<div class="buttons ${layout}">${all.map(
    ({ value, label, description = nothing, style = '' }) =>
      html`<button type="button" class="button ${style} ${size}" data-choice=${value} aria-label=${description} @click=${() => onChoose(value)}>${label}</button>`,
  )}</div>`;
}
