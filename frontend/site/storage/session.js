export function getScores() {
  return read('scores');
}

export function saveScores(scores) {
  write('scores', scores);
}

export function getGame() {
  return read('game');
}

export function saveGame(game) {
  write('game', game);
}

function read(key) {
  return JSON.parse(sessionStorage.getItem(key)) || {};
}

function write(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}
