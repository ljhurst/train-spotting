export function getScores() {
  return read('scores');
}

export function saveScores(scores) {
  write('scores', scores);
}

function read(key) {
  return JSON.parse(sessionStorage.getItem(key)) || {};
}

function write(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}
