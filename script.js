// Gameboard module - handles board state
const Gameboard = (() => {
  let board = ['', '', '', '', '', '', '', '', ''];

  const getBoard = () => board;

  const setMark = (index, mark) => {
    if (index >= 0 && index < 9 && board[index] === '') {
      board[index] = mark;
      return true;
    }
    return false;
  };

  const reset = () => {
    board = ['', '', '', '', '', '', '', '', ''];
  };

  return { getBoard, setMark, reset };
})();

// Player factory
const Player = (name, mark) => {
  return { name, mark };
};

// Game controller - handles game logic
const GameController = (() => {
  let players = [];
  let currentPlayerIndex = 0;
  let gameOver = false;

  const winningCombinations = [
    [0, 1, 2], // top row
    [3, 4, 5], // middle row
    [6, 7, 8], // bottom row
    [0, 3, 6], // left column
    [1, 4, 7], // middle column
    [2, 5, 8], // right column
    [0, 4, 8], // diagonal
    [2, 4, 6]  // diagonal
  ];

  const startGame = (player1Name, player2Name) => {
    players = [
      Player(player1Name, 'X'),
      Player(player2Name, 'O')
    ];
    currentPlayerIndex = 0;
    gameOver = false;
    Gameboard.reset();
  };

  const getCurrentPlayer = () => players[currentPlayerIndex];

  const switchPlayer = () => {
    currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
  };

  const checkWinner = () => {
    const board = Gameboard.getBoard();
    
    for (let combination of winningCombinations) {
      const [a, b, c] = combination;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return players.find(player => player.mark === board[a]);
      }
    }
    return null;
  };

  const checkTie = () => {
    const board = Gameboard.getBoard();
    return board.every(cell => cell !== '') && !checkWinner();
  };

  const playRound = (index) => {
    if (gameOver) {
      return { success: false, message: 'Game is over' };
    }

    const currentPlayer = getCurrentPlayer();
    const success = Gameboard.setMark(index, currentPlayer.mark);

    if (!success) {
      return { success: false, message: 'Cell already taken' };
    }

    const winner = checkWinner();
    if (winner) {
      gameOver = true;
      return { success: true, winner, message: `${winner.name} wins!` };
    }

    if (checkTie()) {
      gameOver = true;
      return { success: true, tie: true, message: "It's a tie!" };
    }

    switchPlayer();
    return { success: true, message: `${getCurrentPlayer().name}'s turn` };
  };

  const resetGame = () => {
    currentPlayerIndex = 0;
    gameOver = false;
    Gameboard.reset();
  };

  const isGameOver = () => gameOver;

  return { 
    startGame, 
    playRound, 
    getCurrentPlayer, 
    resetGame,
    isGameOver
  };
})();

// Display controller - handles DOM manipulation
const DisplayController = (() => {
  const boardElement = document.getElementById('gameboard');
  const messageElement = document.getElementById('game-message');
  const startButton = document.getElementById('start-btn');
  const restartButton = document.getElementById('restart-btn');
  const player1Input = document.getElementById('player1');
  const player2Input = document.getElementById('player2');
  const gameSetup = document.querySelector('.game-setup');
  const gameContainer = document.querySelector('.game-container');

  const renderBoard = () => {
    const board = Gameboard.getBoard();
    boardElement.innerHTML = '';

    board.forEach((mark, index) => {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.index = index;
      cell.textContent = mark;
      
      if (mark === 'X') {
        cell.classList.add('x');
      } else if (mark === 'O') {
        cell.classList.add('o');
      }

      if (!GameController.isGameOver() && mark === '') {
        cell.classList.add('available');
      }

      cell.addEventListener('click', handleCellClick);
      boardElement.appendChild(cell);
    });
  };

  const handleCellClick = (e) => {
    const index = parseInt(e.target.dataset.index);
    const result = GameController.playRound(index);

    if (result.success) {
      renderBoard();
      updateMessage(result.message, result.winner || result.tie);
    }
  };

  const updateMessage = (message, gameEnd = false) => {
    messageElement.textContent = message;
    
    if (gameEnd) {
      messageElement.classList.add('game-end');
    } else {
      messageElement.classList.remove('game-end');
    }
  };

  const startGame = () => {
    const player1Name = player1Input.value.trim() || 'Player 1';
    const player2Name = player2Input.value.trim() || 'Player 2';

    GameController.startGame(player1Name, player2Name);
    
    gameSetup.style.display = 'none';
    gameContainer.style.display = 'block';

    renderBoard();
    updateMessage(`${player1Name}'s turn`);
  };

  const restartGame = () => {
    GameController.resetGame();
    renderBoard();
    updateMessage(`${GameController.getCurrentPlayer().name}'s turn`);
  };

  const init = () => {
    startButton.addEventListener('click', startGame);
    restartButton.addEventListener('click', restartGame);

    player1Input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') startGame();
    });

    player2Input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') startGame();
    });
  };

  return { init };
})();

// Initialize the game
DisplayController.init();
