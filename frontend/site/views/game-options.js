/** The collapsed section holding players and, behind a confirmation, quitting. */
export function createGameOptions({ onQuit }) {
  const section = document.getElementById('game-options');
  const link = document.getElementById('quit-link');
  const confirmation = document.getElementById('quit-confirm');

  document
    .getElementById('btn-quit')
    .addEventListener('click', () => ask(true));
  document
    .getElementById('btn-keep-playing')
    .addEventListener('click', () => ask(false));
  document.getElementById('btn-erase').addEventListener('click', () => {
    ask(false);
    section.open = false;
    onQuit();
  });

  function ask(asking) {
    link.hidden = asking;
    confirmation.hidden = !asking;
  }
}
