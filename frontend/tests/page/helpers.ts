import { TRAINS, type TrainId } from '../../site/trains.ts';
import { chart, loadPage, setWide } from './load-page.ts';

type Scores = Record<string, number>;

/** Clears the saved game and loads the page on a narrow screen. */
export async function freshPage() {
  sessionStorage.clear();
  setWide(false);
  await loadPage();
}

// The colors tests name come first, then every other train.
const colors: TrainId[] = [
  ...new Set<TrainId>(['red', 'blue', 'green', ...TRAINS.map(({ id }) => id)]),
];

/** Adds the players, each with their own train, and presses Let's play. */
export function startGame(...names: string[]) {
  for (const [index, name] of names.entries()) {
    addPlayer(name, colors[index]);
  }
  play();
}

/** Plays all thirteen rounds, asking `scoresFor` what each one scored. */
export function finishGame(
  scoresFor: (round: number) => Scores = () => ({ Ann: 1, Bob: 2 }),
) {
  for (let round = 0; round < 13; round++) {
    saveRound(scoresFor(round));
  }
}

/** The element with `id`, which the test expects to be on the page. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

export function nameInput() {
  return byId<HTMLInputElement>('input-add-player');
}

export function trainRadios() {
  return [
    ...document.querySelectorAll<HTMLInputElement>('input[name="train"]'),
  ];
}

export function addPlayer(name: string, color: TrainId | '' = 'red') {
  nameInput().value = name;
  for (const radio of trainRadios()) {
    radio.checked = radio.value === color;
  }
  byId('btn-add-player').click();
}

export function playerNames() {
  const rows = document.querySelectorAll<HTMLElement>(
    '#player-list [data-name]',
  );
  return [...new Set([...rows].map((row) => row.dataset.name))];
}

export function scoreInput(name: string) {
  return inputs().find(
    (input) => input.dataset.name === name,
  ) as HTMLInputElement;
}

export function type(name: string, score: number | string) {
  const input = scoreInput(name);
  input.value = String(score);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

export function fix(name: string, score: number | string) {
  type(name, score);
  scoreInput(name).dispatchEvent(new Event('change', { bubbles: true }));
}

export function press(target: EventTarget, key: string) {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
}

export function saveButton() {
  return byId<HTMLButtonElement>('btn-save-round');
}

export function saveRound(scores: Scores) {
  for (const [name, score] of Object.entries(scores)) {
    type(name, score);
  }
  saveButton().click();
}

export function roundNumber() {
  return byId('round-number').textContent;
}

export function sheetScores() {
  return [...document.querySelectorAll('#round-sheet tr')]
    .slice(1)
    .map((row) => [...row.querySelectorAll('td')].map((td) => td.textContent));
}

export function pickRound(index: number) {
  document
    .querySelector<HTMLElement>(`#round-sheet [data-round="${index}"]`)
    ?.click();
}

export function removeButton(name: string) {
  return [
    ...document.querySelectorAll<HTMLElement>('[data-action="remove"]'),
  ].find((button) => button.dataset.name === name) as HTMLElement;
}

export function removalChoice(name: string, choice: string) {
  const row = [
    ...document.querySelectorAll<HTMLElement>('#player-list div[data-name]'),
  ].find((element) => element.dataset.name === name);
  return row?.querySelector<HTMLElement>(`[data-choice="${choice}"]`) ?? null;
}

export function removePlayer(name: string) {
  removeButton(name).click();
  removalChoice(name, 'remove')?.click();
}

export function play() {
  byId('btn-play').click();
}

export function quitGame() {
  byId('btn-quit').click();
  choose('quit-confirm', 'scores');
}

export function choose(confirmation: string, choice: string) {
  document
    .querySelector<HTMLElement>(`#${confirmation} [data-choice="${choice}"]`)
    ?.click();
}

export function screen() {
  return isShown('btn-play') ? 'setup' : 'play';
}

export function isShown(id: string) {
  const element = document.getElementById(id);
  return element !== null && !element.closest('[hidden]');
}

export function standingsComeAfterGraph() {
  const graph = byId('canvas-container');
  const standings = byId('standings');
  return Boolean(
    graph.compareDocumentPosition(standings) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
}

export function chartLines() {
  return Object.fromEntries(
    chart.data.datasets.map(({ label, data }) => [label, data]),
  );
}

export function text(id: string) {
  return byId(id).textContent;
}

export function standingRow(name: string) {
  return standingButtons().find(
    (row) => row.dataset.name === name,
  ) as HTMLElement;
}

export function standingRows() {
  return standingButtons().map((row) =>
    [...row.querySelectorAll('span:not(.image)')].map((s) => s.textContent),
  );
}

export function playerOrder() {
  return inputs().map((input) => input.dataset.name);
}

export function scorecardRow(name: string) {
  const row = scoreInput(name).closest('.round-row') as HTMLElement;
  return ['.standing-rank', '.standing-last', '.standing-total'].map(
    (cell) => row.querySelector(cell)?.textContent,
  );
}

function inputs() {
  return [
    ...document.querySelectorAll<HTMLInputElement>('#round-scores input'),
  ];
}

function standingButtons() {
  return [...document.querySelectorAll<HTMLElement>('#standing-rows button')];
}
