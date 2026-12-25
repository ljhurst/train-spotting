import type { Graph } from '../types.ts';
import './graph-card.css';
import { html } from 'lit-html';

export function graphCard(graph: Graph) {
  return html`<div class="box">
    <h2 class="title is-5 mb-2">The race</h2>
    ${graph.element}
  </div>`;
}
