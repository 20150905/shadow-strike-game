
const canvas = document.getElementById("arena");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const game = document.getElementById("game");
const statusText = document.getElementById("status");

let keys = {};
let playing = false;
let score = 0;
let timeLeft = 120;
let bots = [];
let player;

const TOTAL_PLAYERS = 10;

function createPlayer() {
  return {
    x: 400,
    y: 250,
    radius: 15,
    speed: 4,
    color: "#3987ff",
    points: 0
  };
}

function createBot(i) {
  return {
    x: 80 + Math.random() * 640,
    y: 80 + Math.random() * 340,
    radius: 14,
    speed: 1.2 + Math.random() * 1.2,
    color: "#ff4545",
    direction: Math.random() * Math.PI * 2,
    turnTimer: 0,
    id: i
  };
}

function startGame() {
  player = createPlayer();
  bots = [];

  // Bots vullen de arena tot 10 spelers
  for (let i = 0; i < TOTAL_PLAYERS - 1; i++) {
    bots.push(createBot(i));
  }

  score = 0;
  timeLeft = 120;
  playing = true;

  menu.style.display = "none";
  game.style.display = "block";

  draw();
  countdown();
}

function joinGame() {
  startGame();
}

function countdown() {
  if (!playing) return;

  if (timeLeft <= 0) {
    playing = false;
    alert("Game over! Score: " + score);
    menu.style.display = "block";
    game.style.display = "none";
    if (statusText) statusText.textContent = "Je score: " + score;
    return;
  }

  timeLeft--;
  setTimeout(countdown, 1000);
}

function movePlayer() {
  if (keys["w"] || keys["ArrowUp"]) player.y -= player.speed;
  if (keys["s"] || keys["ArrowDown"]) player.y += player.speed;
  if (keys["a"] || keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["d"] || keys["ArrowRight"]) player.x += player.speed;

  player.x = Math.max(20, Math.min(canvas.width - 20, player.x));
  player.y = Math.max(20, Math.min(canvas.height - 20, player.y));
}

function moveBots() {
  bots.forEach(bot => {
    bot.turnTimer--;

    // Bots kiezen af en toe een andere richting
    if (bot.turnTimer <= 0) {
      bot.direction += (Math.random() - 0.5) * 2;
      bot.turnTimer = 30 + Math.random() * 60;
    }

    // Bots bewegen richting de speler
    const dx = player.x - bot.x;
    const dy = player.y - bot.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 220 && distance > 0) {
      bot.direction = Math.atan2(dy, dx);
    }

    bot.x += Math.cos(bot.direction) * bot.speed;
    bot.y += Math.sin(bot.direction) * bot.speed;

    // Bots keren om bij de rand
    if (bot.x < 20 || bot.x > canvas.width - 20) {
      bot.direction = Math.PI - bot.direction;
    }

    if (bot.y < 20 || bot.y > canvas.height - 20) {
      bot.direction = -bot.direction;
    }

    bot.x = Math.max(20, Math.min(canvas.width - 20, bot.x));
    bot.y = Math.max(20, Math.min(canvas.height - 20, bot.y));
  });
}

function checkTag() {
  bots.forEach(bot => {
    const dx = player.x - bot.x;
    const dy = player.y - bot.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < player.radius + bot.radius) {
      score++;
      player.x = 400;
      player.y = 250;

      bot.x = 60 + Math.random() * 680;
      bot.y = 60 + Math.random() * 380;
    }
  });
}

function drawArena() {
  ctx.fillStyle = "#101a2b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid
  ctx.strokeStyle = "#1d2c43";
  ctx.lineWidth = 1;

  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Arena border
  ctx.strokeStyle = "#4185ff";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
}

function drawCharacter(entity, label) {
  ctx.beginPath();
  ctx.fillStyle = entity.color;
  ctx.shadowColor = entity.color;
  ctx.shadowBlur = 12;
  ctx.arc(entity.x, entity.y, entity.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "white";
  ctx.font = "12px Arial";
  ctx.textAlign = "center";
  ctx.fillText(label, entity.x, entity.y - 22);
}

function drawHUD() {
  ctx.fillStyle = "white";
  ctx.textAlign = "left";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 18, 30);
  ctx.fillText("Tijd: " + timeLeft, 18, 58);
  ctx.fillText("Bots: " + bots.length, 18, 86);
}

function draw() {
  if (!playing) return;

  movePlayer();
  moveBots();
  checkTag();

  drawArena();

  bots.forEach((bot, i) => {
    drawCharacter(bot, "BOT " + (i + 1));
  });

  drawCharacter(player, "YOU");
  drawHUD();

  requestAnimationFrame(draw);
}

document.addEventListener("keydown", e => {
  keys[e.key] = true;

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
    e.preventDefault();
  }
});

document.addEventListener("keyup", e => {
  keys[e.key] = false;
});
