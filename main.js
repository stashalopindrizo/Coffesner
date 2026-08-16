// =========================
// CANVAS & CONTEXT
// =========================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

// =========================
// DOM ELEMENTS
// =========================
const tetaPortrait      = document.getElementById("tetaPortrait");
const fillTextEl        = document.getElementById("fillText");
const fillBarEl         = document.getElementById("fillBar");
const timeTextEl        = document.getElementById("timeText");
const statusTextEl      = document.getElementById("statusText");
const levelTextEl       = document.getElementById("levelText");
const livesTextEl       = document.getElementById("livesText");
const startScreen       = document.getElementById("startScreen");
const startBtn          = document.getElementById("startBtn");
const levelTransitionScreen = document.getElementById("levelTransitionScreen");
const walkingTeta = document.getElementById("walkingTeta");
const muteBtn           = document.getElementById("muteBtn");
const mobileLegendOverlay = document.getElementById("mobileLegendOverlay");
const closeLegendBtn    = document.getElementById("closeLegendBtn");

const overlayLivesTextEl = document.getElementById("overlayLivesText");
const overlayFillTextEl  = document.getElementById("overlayFillText");
const overlayFillBarEl   = document.getElementById("overlayFillBar");
const overlayLevelTextEl = document.getElementById("overlayLevelText");
const overlayTimeTextEl  = document.getElementById("overlayTimeText");
const overlayMuteBtn     = document.getElementById("overlayMuteBtn");
const overlayPauseBtn    = document.getElementById("overlayPauseBtn");
const overlayRestartBtn  = document.getElementById("overlayRestartBtn");
const overlayInfoBtn     = document.getElementById("overlayInfoBtn");

const gameArea = document.querySelector(".game-area");

const backgroundImages = [
  "assets/images/backgrounds/bg_1.jpg",
  "assets/images/backgrounds/bg_2.jpg",
  "assets/images/backgrounds/bg_3.jpg",
  "assets/images/backgrounds/bg_4.jpg",
  "assets/images/backgrounds/bg_5.jpg",
  "assets/images/backgrounds/bg_6.jpg",
  "assets/images/backgrounds/bg_7.jpg",
  "assets/images/backgrounds/bg_8.jpg",
  "assets/images/backgrounds/bg_9.jpg",
  "assets/images/backgrounds/bg_10.jpg",
  "assets/images/backgrounds/bg_11.jpg",
];


function shuffleArray(array) {
  return array
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(item => item.value);
}

function getNextBackground() {
  if (bgPool.length === 0) {
    bgPool = shuffleArray(backgroundImages);
  }

  return bgPool.pop();
}

function changeBackground() {
  const nextBg = getNextBackground();

  gameArea.style.backgroundImage = `url("${nextBg}")`;
}

// =========================
// ASSETS - IMAGES
// =========================
function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

const coffeeImg   = loadImage("assets/images/coffee.png");
const gymImg      = loadImage("assets/images/gym.png");
const playerImg   = loadImage("assets/images/player.png");
const breakfastImg = loadImage("assets/images/breakfast.png");
const proteinImg  = loadImage("assets/images/protein.png");
const vitaminImg  = loadImage("assets/images/vitamin.png");

const tetaWalkFrames = [
  "assets/images/morning_teta/walk_01.png",
  "assets/images/morning_teta/walk_02.png",
  "assets/images/morning_teta/walk_01.png",
  "assets/images/morning_teta/walk_02.png",
  "assets/images/morning_teta/pause_01.png",
  "assets/images/morning_teta/pause_02.png",
  "assets/images/morning_teta/pause_03.png",
  "assets/images/morning_teta/pause_04.png"
];

// =========================
// ASSETS - SOUNDS
// =========================
const sounds = {
  coffee:   new Audio("assets/sounds/coffee.mp3"),
  gym:      new Audio("assets/sounds/gym.mp3"),
  protein:  new Audio("assets/sounds/protein.mp3"),
  vitamin:  new Audio("assets/sounds/vitamin.mp3"),
  breakfast: new Audio("assets/sounds/breakfast.mp3"),
  levelUp:  new Audio("assets/sounds/levelup.mp3"),
  gameOver: new Audio("assets/sounds/gameover.mp3")
};

const bgMusic = new Audio("assets/sounds/music.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.25;

function playSound(sound) {
  sound.currentTime = 0;
  sound.play();
}

// =========================
// GAME CONSTANTS
// =========================
const COLUMNS      = 8;
const COLUMN_WIDTH = canvas.width / COLUMNS;
const MAX_FILL     = 100;

// =========================
// GAME STATE
// =========================
let gameStarted = false;
let paused      = false;
let gameOver    = false;
let win         = false;
let isMuted     = false;
let isTouching  = false;

let level    = 1;
let lives    = 3;
let fill     = 0;
let timeLeft = 30;

let slowActive  = false;
let slowTimeout = null;

let shakeTimer     = 0;
let bounceTimer    = 0;
let levelUpPending = false;
let levelMessage   = "";
let levelMessageTimer = 0;
let levelTransitionActive = false;
let pauseStart     = 0;

const shakeIntensity = 4;

let items          = [];
let delayedEffects = [];
let floatingTexts  = [];
let bgPool = [];


// =========================
// PLAYER & TETA
// =========================
const player = {
  x:      canvas.width / 2 - 32,
  y:      canvas.height - 80,
  width:  64,
  height: 64,
  speed:  6
};

// =========================
// UI UPDATES
// =========================
function updateLivesUI() {
  livesTextEl.textContent = "❤️".repeat(lives) + "🤍".repeat(3 - lives);
  updateOverlayUI();
}

function updateOverlayUI() {
  if (overlayLivesTextEl) overlayLivesTextEl.textContent = "🤎".repeat(lives) + "🤍".repeat(3 - lives);
  if (overlayFillTextEl)  overlayFillTextEl.textContent  = `Fill: ${fill}/${MAX_FILL}`;
  if (overlayFillBarEl)   overlayFillBarEl.style.width   = `${(fill / MAX_FILL) * 100}%`;
  if (overlayLevelTextEl) overlayLevelTextEl.textContent = `Level: ${level}`;
  if (overlayTimeTextEl)  overlayTimeTextEl.textContent  = `Time: ${timeLeft}`;
}

function updateHUD() {
  fillTextEl.textContent  = `Fill: ${fill}/${MAX_FILL}`;
  fillBarEl.style.width   = `${(fill / MAX_FILL) * 100}%`;
  timeTextEl.textContent  = `Time: ${timeLeft}`;
  levelTextEl.textContent = `Level: ${level}`;
  updateOverlayUI();
}

function updateTetaPortrait() {
  if (level >= 10)     tetaPortrait.src = "assets/images/tetaFinal.png";
  else if (level >= 5) tetaPortrait.src = "assets/images/tetaMid.png";
  else                 tetaPortrait.src = "assets/images/tetaMorning.png";
}

function updateMuteButtons() {
  const icon = isMuted ? "🔇" : "🔊";
  if (muteBtn)       muteBtn.textContent       = icon;
  if (overlayMuteBtn) overlayMuteBtn.textContent = icon;
}

// =========================
// MUTE / PAUSE
// =========================
function toggleMute() {
  isMuted = !isMuted;

  for (const key in sounds) sounds[key].muted = isMuted;
  bgMusic.muted = isMuted;

  updateMuteButtons();

  [muteBtn, overlayMuteBtn].forEach(btn => {
    if (!btn) return;
    btn.style.transform = "scale(0.9)";
    setTimeout(() => { btn.style.transform = "scale(1)"; }, 100);
  });
}

function togglePause() {
  paused = !paused;
  if (overlayPauseBtn) overlayPauseBtn.textContent = paused ? "▶" : "⏸";
}

// =========================
// LEGEND OVERLAY
// =========================
function openLegendOverlay()  { if (mobileLegendOverlay) mobileLegendOverlay.style.display = "flex"; }
function closeLegendOverlay() { if (mobileLegendOverlay) mobileLegendOverlay.style.display = "none"; }

// =========================
// LEVEL / LIFE MANAGEMENT
// =========================
function restartLevel() {
  fill     = 0;
  timeLeft = 30;
  items    = [];
  delayedEffects = [];
  floatingTexts  = floatingTexts.filter(t => t.persistent);
  slowActive = false;
  player.speed = 6;

  if (slowTimeout) {
    clearTimeout(slowTimeout);
    slowTimeout = null;
  }
}

function playLevelTransition(callback) {
  if (!levelTransitionScreen || !walkingTeta) {
    callback();
    return;
  }

  levelTransitionActive = true;
  levelTransitionScreen.classList.remove("hidden");

  let x = levelTransitionScreen.offsetWidth + 160;
  let frameIndex = 0;
  let phase = "walkIn";
  let pauseCounter = 0;
  let levelUpSoundPlayed = false;

  function animateTeta() {
    if (!levelTransitionActive) return;

    const containerWidth = levelTransitionScreen.offsetWidth;
    const middleX = containerWidth / 2 - 60;
    const exitX = -180;

    if (phase === "walkIn") {
      x -= 4;

      if (frameIndex % 12 < 6) {
        walkingTeta.style.backgroundImage = `url("${tetaWalkFrames[0]}")`;
      } else {
        walkingTeta.style.backgroundImage = `url("${tetaWalkFrames[1]}")`;
      }

      if (x <= middleX) {
        phase = "coffee";
        frameIndex = 4;
        pauseCounter = 0;
      }
    }

    else if (phase === "coffee") {
     const coffeeFrame = 4 + Math.floor(pauseCounter / 18);

     if (coffeeFrame < tetaWalkFrames.length) {
      walkingTeta.style.backgroundImage = `url("${tetaWalkFrames[coffeeFrame]}")`;

      if (coffeeFrame === 6 && !levelUpSoundPlayed) {
        playSound(sounds.levelUp);

        levelTransitionScreen.classList.add("level-flash");
         setTimeout(() => {

        levelTransitionScreen.classList.remove("level-flash");
         }, 500)
        levelUpSoundPlayed = true;
      }
     }

     pauseCounter++;

     if (pauseCounter > 90) {
      phase = "walkOut";
      frameIndex = 0;
     }
    }

    else if (phase === "walkOut") {
      x -= 4;

      if (frameIndex % 12 < 6) {
        walkingTeta.style.backgroundImage = `url("${tetaWalkFrames[0]}")`;
      } else {
        walkingTeta.style.backgroundImage = `url("${tetaWalkFrames[1]}")`;
      }

      if (x < exitX) {
        levelTransitionActive = false;
        levelTransitionScreen.classList.add("hidden");
        callback();
        return;
      }
    }

    walkingTeta.style.left = `${x}px`;
    frameIndex++;

    requestAnimationFrame(animateTeta);
  }

  animateTeta();
}

function nextLevel() {
  levelTransitionActive = true;

  items = [];
  delayedEffects = [];
  floatingTexts = [];
  slowActive = false;
  player.speed = 6;

  if (slowTimeout) {
    clearTimeout(slowTimeout);
    slowTimeout = null;
  }
  
  if (level % 3 === 0) {
  changeBackground();
}

  playLevelTransition(() => {
    level++;

    fill = 0;
    timeLeft = 30;
    items = [];
    delayedEffects = [];
    floatingTexts = [];
    slowActive = false;
    player.speed = 6;

    levelMessage = `LEVEL ${level}`;
    levelMessageTimer = 90;

    updateTetaPortrait();
    updateHUD();

    levelTransitionActive = false;
  });
}

function loseLife() {
  lives--;
  updateLivesUI();

  floatingTexts.push({
    text: "LIFE LOST",
    x: canvas.width / 2,
    y: canvas.height / 2,
    life: 80,
    persistent: true
  });

  if (lives <= 0) {
    gameOver = true;
    playSound(sounds.gameOver);
    bgMusic.pause();
    return;
  }

  restartLevel();
}

function resetGame() {
  level    = 1;
  lives    = 3;
  fill     = 0;
  timeLeft = 30;
  gameOver = false;
  win      = false;
  items    = [];
  delayedEffects = [];
  floatingTexts  = [];
  slowActive     = false;
  player.speed   = 6;
  player.x       = canvas.width / 2 - 32;
  player.y       = canvas.height - 80;

  if (slowTimeout) {
    clearTimeout(slowTimeout);
    slowTimeout = null;
  }

  if (gameStarted && !isMuted) {
    bgMusic.currentTime = 0;
    bgMusic.play();
  }

  updateLivesUI();
  updateTetaPortrait();
  updateOverlayUI();
  restartLevel();
  gameLoop();
}

function restartIfAllowed() {
  if (gameOver || win) resetGame();
}

// =========================
// SLOW MOTION
// =========================
function activateSlowMotion() {
  player.speed = 3;
  slowActive   = true;

  if (slowTimeout) clearTimeout(slowTimeout);

  slowTimeout = setTimeout(() => {
    player.speed = 6;
    slowActive   = false;
  }, 3000);
}

// =========================
// DELAYED PENALTIES
// =========================
function schedulePenalty(amount, delay) {
  delayedEffects.push({ amount, triggerTime: Date.now() + delay });
}

function processDelayedEffects() {
  for (let i = delayedEffects.length - 1; i >= 0; i--) {
    if (Date.now() >= delayedEffects[i].triggerTime) {
      fill = Math.max(0, fill - delayedEffects[i].amount);

      floatingTexts.push({
        text: `-${delayedEffects[i].amount}!`,
        x:    player.x + 20,
        y:    player.y,
        life: 60
      });

      delayedEffects.splice(i, 1);
    }
  }
}

// =========================
// SPAWN
// =========================
function getSpawnTypeByLevel() {
  const r = Math.random();

  if (level === 1) {
    if (r < 0.45) return "coffee";
    if (r < 0.65) return "gym";
    if (r < 0.80) return "breakfast";
    if (r < 0.90) return "protein";
    return "vitamin";
  }

  if (level === 2) {
    if (r < 0.35) return "coffee";
    if (r < 0.60) return "gym";
    if (r < 0.75) return "breakfast";
    if (r < 0.88) return "protein";
    return "vitamin";
  }

  // level 3+
  if (r < 0.35) return "coffee";
  if (r < 0.60) return "gym";
  if (r < 0.80) return "protein";
  return "vitamin";
}

function spawnItem() {
  if (!gameStarted || paused || gameOver || win || levelMessageTimer > 0 || levelTransitionActive) return;

  let col, x, blocked = true, attempts = 0;

  while (blocked && attempts < 10) {
    col = Math.floor(Math.random() * COLUMNS);
    x   = col * COLUMN_WIDTH + COLUMN_WIDTH / 2 - 32;

    blocked = items.some(item => Math.abs(item.x - x) < 10 && item.y < 150);
    attempts++;
  }

  if (blocked) return;

  items.push({
    type:   getSpawnTypeByLevel(),
    x,
    y:      -64,
    width:  64,
    height: 64,
    speed:  2
  });
}

// =========================
// COLLISION
// =========================
function isColliding(a, b) {
  return (
    a.x < b.x + b.width  &&
    a.x + a.width  > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// =========================
// TOUCH INPUT
// =========================
function movePlayerToTouch(touchClientX) {
  const rect   = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const touchX = (touchClientX - rect.left) * scaleX;
  const targetX = touchX - player.width / 2;
  const followSpeed = slowActive ? 0.05 : 0.3;

  player.x += (targetX - player.x) * followSpeed;
  player.x  = Math.max(0, Math.min(player.x, canvas.width - player.width));
}

// =========================
// ITEM IMAGE MAP
// =========================
const itemImages = {
  coffee:    coffeeImg,
  gym:       gymImg,
  breakfast: breakfastImg,
  protein:   proteinImg,
  vitamin:   vitaminImg
};

// =========================
// FLOATING TEXTS
// =========================
function addFloatingText(text, offsetX = 20) {
  floatingTexts.push({
    text,
    x: player.x + offsetX + Math.random() * 20 - 10,
    y: player.y + Math.random() * 10 - 5,
    life: 60
  });
}

function drawFloatingTexts() {
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const t = floatingTexts[i];
    t.y -= 1;
    t.life--;

    ctx.font      = "20px Arial";
    ctx.textAlign = "left";
    ctx.shadowBlur = 0;

    if (t.text === "LIFE LOST") {
      ctx.fillStyle  = `rgba(255, 0, 0, ${t.life / 80})`;
      ctx.font       = "40px Arial";
      ctx.textAlign  = "center";
      ctx.shadowBlur = 20;
      ctx.shadowColor = "red";
    } else if (t.text.includes("+")) {
      ctx.fillStyle = `rgba(0, 255, 100, ${t.life / 60})`;
    } else {
      ctx.fillStyle = `rgba(255, 0, 0, ${t.life / 60})`;
    }

    ctx.fillText(t.text, t.x, t.y);
    ctx.shadowBlur = 0;
    ctx.textAlign  = "left";

    if (t.life <= 0) floatingTexts.splice(i, 1);
  }
}

// =========================
// ITEM COLLISION HANDLING
// =========================
function handleItemCollision(item, index) {
  switch (item.type) {
    case "coffee":
      fill = Math.min(fill + 10, MAX_FILL);
      playSound(sounds.coffee);
      sounds.coffee.playbackRate = 0.9 + Math.random() * 0.2;
      bounceTimer = 10;
      addFloatingText("+10!");

      fillBarEl.classList.toggle("near-win", fill >= 80);

      if (fill >= MAX_FILL) levelUpPending = true;
      break;

    case "gym":
      fill = Math.max(fill - 10, 0);
      playSound(sounds.gym);
      shakeTimer = 8;
      addFloatingText("-10!");
      break;

    case "breakfast":
      activateSlowMotion();
      playSound(sounds.breakfast);
      break;

    case "protein":
      fill = Math.min(fill + 5, MAX_FILL);
      playSound(sounds.protein);
      addFloatingText("+5!");
      schedulePenalty(10, 10000);
      break;

    case "vitamin":
      fill = Math.min(fill + 3, MAX_FILL);
      playSound(sounds.vitamin);
      addFloatingText("+3!");
      schedulePenalty(5, 10000);
      break;
  }

  items.splice(index, 1);
}

// =========================
// DRAW FUNCTIONS
// =========================
function drawPlayer() {
  ctx.save();

  if (shakeTimer > 0) {
    const dx = Math.random() * shakeIntensity - shakeIntensity / 2;
    const dy = Math.random() * shakeIntensity - shakeIntensity / 2;
    ctx.translate(dx, dy);
    shakeTimer--;
  }

  const scale      = bounceTimer > 0 ? 1.2 : 1;
  const drawWidth  = player.width  * scale;
  const drawHeight = player.height * scale;

  if (bounceTimer > 0) bounceTimer--;

  ctx.shadowColor = "rgba(255, 220, 120, 0.9)";
  ctx.shadowBlur  = 40;

  ctx.drawImage(
    playerImg,
    player.x - (drawWidth  - player.width)  / 2,
    player.y - (drawHeight - player.height) / 2,
    drawWidth,
    drawHeight
  );

  ctx.restore();
}

function drawItems() {
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    if (!item) continue;

    item.y += item.speed;

    ctx.drawImage(itemImages[item.type], item.x, item.y, item.width, item.height);

    if (isColliding(player, item)) {
      handleItemCollision(item, i);
      continue;
    }

    if (item.y > canvas.height) {
      items.splice(i, 1);
    }
  }
}

function drawLevelMessage() {
  if (levelMessageTimer <= 0) return;

  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.shadowBlur  = 30;
  ctx.shadowColor = "white";
  ctx.fillStyle   = "white";
  ctx.textAlign   = "center";

  ctx.font = "bold 42px Arial";
  ctx.fillText(levelMessage, canvas.width / 2, canvas.height / 2);

  ctx.font = "20px Arial";
  ctx.fillText("Morning Teta survives another round", canvas.width / 2, canvas.height / 2 + 40);

  ctx.restore();
  levelMessageTimer--;
}

function drawGameOver() {
  ctx.fillStyle = "red";
  ctx.font      = "48px Arial";
  ctx.fillText("GAME OVER", canvas.width / 2 - 150, canvas.height / 2);

  ctx.fillStyle = "white";
  ctx.font      = "24px Arial";
  ctx.fillText("Press R to restart", canvas.width / 2 - 110, canvas.height / 2 + 50);
}

// =========================
// STATUS BAR
// =========================
function updateStatusBar() {
  if (fill >= MAX_FILL && !levelUpPending) {
    statusTextEl.textContent = "FINAL SIP: COFFEE ☕";
    statusTextEl.style.color = "gold";
    fillBarEl.classList.add("pulse");
  } else if (slowActive) {
    statusTextEl.textContent = "SLOW!";
    statusTextEl.style.color = "yellow";
  } else {
    statusTextEl.textContent = "";
  }
}

// =========================
// GAME LOOP
// =========================
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (paused || !gameStarted) {
    requestAnimationFrame(gameLoop);
    return;
  }

  if (levelTransitionActive) {
    updateHUD();
    requestAnimationFrame(gameLoop);
    return;
  }

  updateHUD();
  updateStatusBar();
  processDelayedEffects();

  if (gameOver) {
    drawGameOver();
    return;
  }

  // Player movement (keyboard)
  if (keys["ArrowLeft"]  && player.x > 0)                         player.x -= player.speed;
  if (keys["ArrowRight"] && player.x < canvas.width - player.width) player.x += player.speed;

  drawPlayer();
  drawItems();

  if (levelUpPending) {
    nextLevel();
    levelUpPending = false;
  }

  drawFloatingTexts();
  drawLevelMessage();

  requestAnimationFrame(gameLoop);
}

// =========================
// INPUT EVENTS
// =========================
const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.key] = true;

  if (e.key.toLowerCase() === "p") {
    if (!paused) {
      paused     = true;
      pauseStart = Date.now();
    } else {
      paused = false;
      const pauseDuration = Date.now() - pauseStart;
      delayedEffects.forEach(ef => { ef.triggerTime += pauseDuration; });
    }
  }

  if ((gameOver || win) && (e.key === "r" || e.key === "R")) restartIfAllowed();
});

window.addEventListener("keyup", (e) => { keys[e.key] = false; });

canvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  isTouching = true;
}, { passive: false });

canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  if (isTouching) movePlayerToTouch(e.touches[0].clientX);
}, { passive: false });

canvas.addEventListener("touchend", (e) => {
  e.preventDefault();
  isTouching = false;
}, { passive: false });

// =========================
// BUTTON EVENTS
// =========================
if (muteBtn)          muteBtn.addEventListener("click", toggleMute);
if (overlayMuteBtn)   overlayMuteBtn.addEventListener("click", toggleMute);
if (overlayPauseBtn)  overlayPauseBtn.addEventListener("click", togglePause);
if (overlayRestartBtn) overlayRestartBtn.addEventListener("click", restartIfAllowed);
if (overlayInfoBtn)   overlayInfoBtn.addEventListener("click", openLegendOverlay);
if (closeLegendBtn)   closeLegendBtn.addEventListener("click", closeLegendOverlay);

startBtn.addEventListener("click", () => {
  gameStarted = true;
  startScreen.style.display = "none";
  bgMusic.currentTime = 0;
  bgMusic.play();
  gameLoop();
});

// =========================
// INTERVALS
// =========================
setInterval(spawnItem, 800);

setInterval(() => {
  if (gameStarted && !paused && !gameOver && !win && !levelTransitionActive) {
    timeLeft--;
    if (timeLeft <= 0) {
      loseLife();
      playSound(sounds.gameOver);
    }
  }
}, 1000);

// =========================
// INIT
// =========================
window.onload = function () {
  updateLivesUI();
  gameLoop();
};