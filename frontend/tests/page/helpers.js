import { TRAINS } from '../../site/trains.js';
import { chart, loadPage, setWide } from './load-page.js';

/** Clears the saved game and loads the page on a narrow screen. */
export async function freshPage() {
  sessionStorage.clear();
  setWide(false);
  await loadPage();
}

// The colors tests name come first, then every other train.
const colors = [
  ...new Set(['red', 'blue', 'green', ...TRAINS.map(({ id }) => id)]),
];

/** Adds the players, each with their own train, and presses Let's play. */
export function startGame(...names) {
  for (const [index, name] of names.entries()) {
    addPlayer(name, colors[index]);
  }
  play();
}

/** Plays all thirteen rounds, asking `scoresFor` what each one scored. */
export function finishGame(scoresFor = () => ({ Ann: 1, Bob: 2 })) {
  for (let round = 0; round < 13; round++) {
    saveRound(scoresFor(round));
  }
}

export function nameInput() {
  return document.getElementById('input-add-player');
}

export function trainRadios() {
  return [...document.querySelectorAll('input[name="train"]')];
}

export function addPlayer(name, color = 'red') {
  nameInput().value = name;
  for (const radio of trainRadios()) {
    radio.checked = radio.value === color;
  }
  document.getElementById('btn-add-player').click();
}

export function playerNames() {
  const rows = document.querySelectorAll('#player-list [data-name]');
  return [...new Set([...rows].map((row) => row.dataset.name))];
}

export function scoreInput(name) {
  return [...document.querySelectorAll('#round-scores input')].find(
    (input) => input.dataset.name === name,
  );
}

export function type(name, score) {
  const input = scoreInput(name);
  input.value = String(score);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

export function fix(name, score) {
  type(name, score);
  scoreInput(name).dispatchEvent(new Event('change', { bubbles: true }));
}

export function press(target, key) {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
}

export function saveButton() {
  return document.getElementById('btn-save-round');
}

export function saveRound(scores) {
  for (const [name, score] of Object.entries(scores)) {
    type(name, score);
  }
  saveButton().click();
}

export function roundNumber() {
  return document.getElementById('round-number').textContent;
}

export function sheetScores() {
  return [...document.querySelectorAll('#round-sheet tr')]
    .slice(1)
    .map((row) => [...row.querySelectorAll('td')].map((td) => td.textContent));
}

export function pickRound(index) {
  document.querySelector(`#round-sheet [data-round="${index}"]`).click();
}
export function removeButton(name) {
  return [...document.querySelectorAll('[data-action="remove"]')].find(
    (button) => button.dataset.name === name,
  );
}

export function removalChoice(name, choice) {
  const row = [
    ...document.querySelectorAll('#player-list div[data-name]'),
  ].find((element) => element.dataset.name === name);
  return row?.querySelector(`[data-choice="${choice}"]`) ?? null;
}

export function removePlayer(name) {
  removeButton(name).click();
  removalChoice(name, 'remove')?.click();
}

export function play() {
  document.getElementById('btn-play').click();
}

export function quitGame() {
  document.getElementById('btn-quit').click();
  choose('quit-confirm', 'scores');
}

export function choose(confirmation, choice) {
  document.querySelector(`#${confirmation} [data-choice="${choice}"]`).click();
}

export function screen() {
  return isShown('btn-play') ? 'setup' : 'play';
}

export function isShown(id) {
  const element = document.getElementById(id);
  return element !== null && !element.closest('[hidden]');
}

export function standingsComeAfterGraph() {
  const graph = document.getElementById('canvas-container');
  const standings = document.getElementById('standings');
  return Boolean(
    graph.compareDocumentPosition(standings) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
}

export function chartLines() {
  return Object.fromEntries(
    chart.data.datasets.map(({ label, data }) => [label, data]),
  );
}

export function text(id) {
  return document.getElementById(id).textContent;
}

export function standingRow(name) {
  return [...document.querySelectorAll('#standing-rows button')].find(
    (row) => row.dataset.name === name,
  );
}

export function standingRows() {
  return [...document.querySelectorAll('#standing-rows button')].map((row) =>
    [...row.querySelectorAll('span:not(.image)')].map((s) => s.textContent),
  );
}

export function playerOrder() {
  return [...document.querySelectorAll('#round-scores input')].map(
    (input) => input.dataset.name,
  );
}

export function scorecardRow(name) {
  const row = scoreInput(name).closest('.round-row');
  return ['.standing-rank', '.standing-last', '.standing-total'].map(
    (cell) => row.querySelector(cell).textContent,
  );
}
