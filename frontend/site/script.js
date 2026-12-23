/* globals Chart */

(() => {
  const COLORS = {
    red: '#df4933',
    orange: '#ff8c00',
    yellow: '#fdd949',
    green: '#008000',
    blue: '#4169e1',
    purple: '#800080',
    brown: '#8b4513',
    pink: '#ff1493',
    white: '#ffffff',
  };

  const ROUNDS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

  const config = {
    type: 'line',
    data: {
      labels: ['Start', ...ROUNDS],
      datasets: [],
    },
    options: {
      responsive: true,
      tooltips: {
        mode: 'index',
        intersect: false,
        itemSort: (a, b) => (a.yLabel < b.yLabel ? -1 : 1),
      },
      hover: {
        mode: 'nearest',
        intersect: true,
      },
      scales: {
        xAxes: [
          {
            display: true,
            scaleLabel: {
              display: false,
              labelString: 'Month',
            },
          },
        ],
        yAxes: [
          {
            display: true,
            scaleLabel: {
              display: false,
              labelString: 'Value',
            },
            ticks: {
              beginAtZero: true,
            },
          },
        ],
      },
    },
  };

  window.onload = () => {
    const ctx = document.getElementById('canvas').getContext('2d');
    console.log('ctx', ctx);
    console.log('config', config);
    window.myLine = new Chart(ctx, config);

    restoreInputs();
  };

  function restoreInputs() {
    const game = getGame();

    if (game) {
      const inputStartingTiles = getStartingTilesInput();
      inputStartingTiles.value = game.startingTiles;
    }

    const scores = getScores();

    if (Object.keys(scores).length === 0) {
      return;
    }

    Object.entries(scores).forEach(([name, score]) => {
      console.log('name, score', name, score);

      const row = addPlayer(name, score.color);

      Object.entries(score.rounds).forEach(([round, score]) => {
        if (round > 12) {
          return;
        }

        row.querySelector(`input[data-round="${round}"]`).value = score;
      });
    });

    Object.entries(scores).forEach(([name, score]) => {
      config.data.datasets.forEach((dataset) => {
        if (dataset.label === name) {
          const orderedRoundScores = Object.entries(score.rounds)
            .sort((a, b) => parseInt(b[0], 10) - parseInt(a[0], 10))
            .map((a) => a[1]);
          const roundSums = cumSums(orderedRoundScores);
          console.log('roundSums', roundSums);

          dataset.data = roundSums;
        }
      });
    });

    setTabIndexes();

    window.myLine.update();
  }

  function getStartingTilesInput() {
    return document.getElementById('input-starting-tiles');
  }

  function getScoreInputs() {
    return [...document.querySelectorAll('input.score-input')];
  }

  function addPlayerDataset(name, colorName) {
    const color = COLORS[colorName];

    config.data.datasets.push({
      backgroundColor: color,
      borderColor: color,
      data: [0],
      fill: false,
      label: name,
      lineTension: 0,
    });
  }

  function createPlayerRow(name, color) {
    const scoreCells = ROUNDS.map(
      (round) =>
        `<td><input class="input is-small score-input" type="number" data-round="${round}"></td>`,
    ).join('');

    const row = document.createElement('tr');
    row.innerHTML = `
                <td>${createPlayerNameAndImageHtml(color)}</td>
                ${scoreCells}
                <td><button class="button is-danger is-small is-outlined">X</button></td>
            `;
    row.querySelector('.player-name').textContent = name;

    return row;
  }

  function createPlayerNameAndImageHtml(color) {
    return `
            <div class="level is-mobile">
                <div class="level-left">
                    <div class="level-item">
                        <span class="player-name mr-4"></span>
                        <figure class="image is-32x32"><img class="is-rounded" src="assets/${color}-train.jpg"></figure>
                    </div>
                </div>
            </div>
        `;
  }

  function setTabIndexes() {
    const numPlayers = Object.keys(getScores()).length;

    getScoreInputs().forEach((input, index) => {
      input.tabIndex =
        (index % ROUNDS.length) * numPlayers +
        Math.floor(index / ROUNDS.length) +
        10;
    });
  }

  function getScores() {
    return JSON.parse(sessionStorage.getItem('scores')) || {};
  }

  function saveScores(scores) {
    sessionStorage.setItem('scores', JSON.stringify(scores));
  }

  function getGame() {
    return JSON.parse(sessionStorage.getItem('game')) || {};
  }

  function saveGame(game) {
    sessionStorage.setItem('game', JSON.stringify(game));
  }

  function startingRounds() {
    return { 13: 0 };
  }

  function cumSums(scores) {
    let sum;
    return scores.map((elem) => (sum = (sum || 0) + elem));
  }

  // Events

  document
    .getElementById('input-starting-tiles')
    .addEventListener('change', (e) => {
      console.log('input-starting-tiles change');

      const game = getGame();
      game.startingTiles = e.target.value;

      saveGame(game);
    });

  document.getElementById('btn-new-game').addEventListener('click', () => {
    console.log('btn-new-game click');

    const scores = getScores();

    Object.keys(scores).forEach((name) => {
      scores[name].rounds = startingRounds();
    });

    saveScores(scores);

    const inputs = getScoreInputs();

    inputs.forEach((input) => {
      input.value = undefined;
    });

    config.data.datasets.forEach((dataset) => {
      dataset.data = [0];
    });

    window.myLine.update();
  });

  document.getElementById('btn-add-player').addEventListener('click', () => {
    console.log('btn-add-player click');

    const inputAddPlayer = document.getElementById('input-add-player');
    const newPlayer = inputAddPlayer.value.trim();

    const nameError = getPlayerNameError(newPlayer);
    inputAddPlayer.setCustomValidity(nameError);
    if (nameError) {
      inputAddPlayer.reportValidity();
      return;
    }

    const selectPlayerColor = document.getElementById('select-player-color');
    if (!selectPlayerColor.value) {
      selectPlayerColor.setCustomValidity('Pick a train color');
      selectPlayerColor.reportValidity();
      return;
    }

    inputAddPlayer.value = '';

    const newPlayerColor = selectPlayerColor.value;
    selectPlayerColor.value = '';

    addPlayer(newPlayer, newPlayerColor);
  });

  document.getElementById('input-add-player').addEventListener('input', (e) => {
    e.target.setCustomValidity('');
  });

  document
    .getElementById('select-player-color')
    .addEventListener('change', (e) => {
      e.target.setCustomValidity('');
    });

  document
    .getElementById('btn-download-results')
    .addEventListener('click', () => {
      console.log('btn-download-results click');

      downloadResults();
    });

  function getPlayerNameError(name) {
    if (!name) {
      return 'Enter a player name';
    }

    if (Object.hasOwn(getScores(), name)) {
      return 'That player is already in the game';
    }

    return '';
  }

  function addRemovePlayerButtonEventListener(row, name) {
    row.querySelector('button').addEventListener('click', () => {
      console.log('btn-remove-player click', name);

      removePlayer(row, name);
    });
  }

  function addPlayer(name, color) {
    console.log('addPlayer', name, color);

    const row = createPlayerRow(name, color);
    document.getElementsByTagName('tbody')[0].appendChild(row);

    addScoreInputEventListeners(row, name);
    addRemovePlayerButtonEventListener(row, name);

    addPlayerDataset(name, color);

    const scores = getScores();

    if (!Object.hasOwn(scores, name)) {
      scores[name] = {
        color: color,
        rounds: startingRounds(),
      };
    }

    saveScores(scores);

    setTabIndexes();

    window.myLine.update();

    return row;
  }

  function removePlayer(row, name) {
    row.remove();

    const dataSetIndex = config.data.datasets.findIndex(
      (dataset) => dataset.label === name,
    );
    if (dataSetIndex !== -1) {
      config.data.datasets.splice(dataSetIndex, 1);
    }

    const scores = getScores();

    if (scores[name]) {
      delete scores[name];
    }

    saveScores(scores);

    setTabIndexes();

    window.myLine.update();
  }

  function addScoreInputEventListeners(row, name) {
    row.querySelectorAll('input.score-input').forEach((element) => {
      element.addEventListener('change', (e) => {
        console.log('e', e);
        const { round } = e.target.dataset;
        const score = parseInt(e.target.value, 10);

        const scores = getScores();
        console.log('scores', scores);

        let nameObj = scores[name];
        nameObj = nameObj || {};
        const nameScore = nameObj.rounds || {};
        console.log('nameScore', nameScore);

        nameScore[round] = score;
        nameObj.rounds = nameScore;
        scores[name] = nameObj;

        saveScores(scores);

        config.data.datasets.forEach((dataset) => {
          console.log('dataset', dataset);
          if (dataset.label === name) {
            const orderedRoundScores = Object.entries(nameScore)
              .sort((a, b) => parseInt(b[0], 10) - parseInt(a[0], 10))
              .map((a) => a[1]);
            const roundSums = cumSums(orderedRoundScores);

            dataset.data = roundSums;
          }
        });

        window.myLine.update();
      });
    });
  }

  // Download Results

  function downloadResults() {
    // {
    //   game: {
    //      downloaded_at: timestamp,
    //      starting_tiles: number
    //   },
    //   scores: [
    //      {
    //          player: string,
    //          rounds: {
    //              12: number
    //          },
    //          total: number
    //      },
    //      ...
    //   ]
    // }

    const game = getGame();
    const scores = getScores();

    const results = {
      game: {
        downloaded_at: Date.now(),
        starting_tiles: parseInt(game.startingTiles, 10),
      },
      scores: Object.entries(scores).map(([player, scores]) => ({
        player,
        color: scores.color,
        rounds: scores.rounds,
        total: Object.values(scores.rounds).reduce((acc, val) => acc + val, 0),
      })),
    };

    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(results));

    const dlAnchorElem = document.getElementById('anchor-download');

    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', 'trains-results.json');
    dlAnchorElem.click();
  }
})();
