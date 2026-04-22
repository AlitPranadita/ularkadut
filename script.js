const menu = document.getElementById("menu");
const gameContainer = document.getElementById("game");
const startBtn = document.getElementById("startBtn");

const board = document.getElementById("board");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");

const gameOverScreen = document.getElementById("gameOverScreen");
const restartBtn = document.getElementById("restartBtn");
const finalScore = document.getElementById("finalScore");

const size = 15;

let snake, food, direction, score, highScore;
let gameStarted = false;

let speed = 220;
let gameInterval;

const eatSound = new Audio("eat.mp3");
const gameOverSound = new Audio("game-over.mp3");
const startSound = new Audio("start.mp3");
startSound.volume = 0.4;
startSound.loop = true;

// optional (biar tidak terlalu keras)
eatSound.volume = 0.3;
gameOverSound.volume = 0.4;

// START GAME
startBtn.addEventListener("click", () => {
  startSound.currentTime = 0;
  startSound.play().catch(() => {});
  startGame();
});

function startGame() {
  menu.style.display = "none";
  gameContainer.style.display = "block";
  initGame();
}

// INIT GAME
function initGame() {
  snake = [{ x: 7, y: 7 }];
  direction = { x: 1, y: 0 };
  food = randomFood();
  score = 0;
  gameStarted = true;

  scoreEl.innerText = "Score: 0";

  highScore = localStorage.getItem("highScore") || 0;
  highScoreEl.innerText = "High Score: " + highScore;

  createGrid();
  draw();

  clearInterval(gameInterval);
  gameInterval = setInterval(update, speed);
}

// GRID
function createGrid() {
  board.innerHTML = "";
  for (let i = 0; i < size * size; i++) {
    const div = document.createElement("div");
    div.classList.add("cell");
    board.appendChild(div);
  }
}

// DRAW
function draw() {
  const cells = document.querySelectorAll(".cell");

  cells.forEach(cell => cell.className = "cell");

  snake.forEach((part, index) => {
    const cell = cells[part.y * size + part.x];

    if (index === 0) {
      cell.classList.add("snake-head");
    } else {
      cell.classList.add("snake");

      // warna makin gelap ke belakang
      const opacity = 1 - index * 0.05;
      cell.style.opacity = opacity > 0.3 ? opacity : 0.3;
    }
  });

  cells[food.y * size + food.x].classList.add("food");
}

// UPDATE
function update() {
  if (!gameStarted) return;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

// COLLISION
  if (
    head.x < 0 || head.x >= size ||
    head.y < 0 || head.y >= size ||
    snake.some(p => p.x === head.x && p.y === head.y)
  ) {
    // 🔇 STOP START SOUND
    startSound.pause();
    startSound.currentTime = 0;

    // 🔊 PLAY GAME OVER SOUND
    gameOverSound.currentTime = 0;
    gameOverSound.play().catch(() => {});

    gameStarted = false;
    finalScore.innerText = "Your Score: " + score;
    gameOverScreen.style.display = "flex";
    return;
  }

  snake.unshift(head);

  // EAT FOOD
  if (head.x === food.x && head.y === food.y) {
    // PLAY EAT SOUND
    eatSound.currentTime = 0;
    eatSound.play();
    // efek burst saat makan
    createBurst(head.x, head.y);
    food = randomFood();
    score++;
   scoreEl.innerText = score;

    // trigger animation
    scoreEl.classList.add("score-pop");

    // reset animation biar bisa dipakai lagi
    setTimeout(() => {
      scoreEl.classList.remove("score-pop");
    }, 200);

    // SPEED INCREASE
    if (score % 5 === 0 && speed > 100) {
      speed -= 10;
      clearInterval(gameInterval);
      gameInterval = setInterval(update, speed);
    }

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
      highScoreEl.innerText = highScore;

      highScoreEl.classList.add("score-pop");
      setTimeout(() => {
        highScoreEl.classList.remove("score-pop");
      }, 200);
    }
  } else {
    snake.pop();
  }

  draw();
}

// FOOD
function randomFood() {
  return {
    x: Math.floor(Math.random() * size),
    y: Math.floor(Math.random() * size)
  };
}

function createBurst(x, y) {
  const boardRect = board.getBoundingClientRect();
  const cellSize = board.clientWidth / size;

  const centerX = boardRect.left + x * cellSize + cellSize / 2;
  const centerY = boardRect.top + y * cellSize + cellSize / 2;

  // jumlah partikel
  for (let i = 0; i < 10; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle");

    // random arah
    const angle = Math.random() * 2 * Math.PI;
    const distance = Math.random() * 40;

    const xMove = Math.cos(angle) * distance + "px";
    const yMove = Math.sin(angle) * distance + "px";

    particle.style.setProperty("--x", xMove);
    particle.style.setProperty("--y", yMove);

    particle.style.left = centerX + "px";
    particle.style.top = centerY + "px";

    document.body.appendChild(particle);

    setTimeout(() => {
      particle.remove();
    }, 600);
  }
}

// KEYBOARD CONTROL
document.addEventListener("keydown", e => {
  if (!gameStarted) return;

  if (e.key === "ArrowUp" && direction.y === 0) direction = { x: 0, y: -1 };
  if (e.key === "ArrowDown" && direction.y === 0) direction = { x: 0, y: 1 };
  if (e.key === "ArrowLeft" && direction.x === 0) direction = { x: -1, y: 0 };
  if (e.key === "ArrowRight" && direction.x === 0) direction = { x: 1, y: 0 };
});

// MOBILE CONTROL
document.querySelectorAll(".ctrl-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    if (!gameStarted) return;

    const dir = btn.dataset.dir;

    if (dir === "up" && direction.y === 0) direction = { x: 0, y: -1 };
    if (dir === "down" && direction.y === 0) direction = { x: 0, y: 1 };
    if (dir === "left" && direction.x === 0) direction = { x: -1, y: 0 };
    if (dir === "right" && direction.x === 0) direction = { x: 1, y: 0 };
  });
});

// RESTART
restartBtn.addEventListener("click", () => {
  gameOverScreen.style.display = "none";

  // 🔊 PLAY START SOUND LAGI
  startSound.currentTime = 0;
  startSound.play().catch(() => {});

  speed = 220;
  initGame();
});