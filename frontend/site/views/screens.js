/** Shows setup or play, carrying the players panel to whichever is visible. */
export function showScreen(game) {
  const panel = document.getElementById('players-panel');
  const slot = document.getElementById(
    game.started ? 'options-slot' : 'setup-slot',
  );
  // Moving a node drops its focus, so only move it between screens.
  if (panel.parentElement !== slot) {
    slot.append(panel);
  }

  document.getElementById('setup-screen').hidden = game.started;
  document.getElementById('play-screen').hidden = !game.started;
  document.getElementById('btn-play').disabled = game.players.length < 2;
}
