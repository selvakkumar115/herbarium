// G0838 Herbarium Theodolite
// Phase 04: HTML5 Canvas setup, rendering loop, canvas sizing, and basic initialization

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 640;

const canvas = document.getElementById("game-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;

const gameState = {
  initialized: false,
  lastTimestamp: 0,
  elapsedTime: 0,
  animationFrameId: null
};

function setupCanvas() {
  if (!canvas || !ctx) {
    console.error("Canvas or 2D context not available.");
    return false;
  }

  const dpr = window.devicePixelRatio || 1;
  canvas.width = LOGICAL_WIDTH * dpr;
  canvas.height = LOGICAL_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return true;
}

function update(dt) {
  gameState.elapsedTime += dt;
}

function render() {
  if (!ctx) return;

  // Conservatory floor background
  ctx.fillStyle = "#0d1812";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Subtle botanical glasshouse grid
  ctx.strokeStyle = "rgba(76, 195, 138, 0.08)";
  ctx.lineWidth = 1;
  const gridSize = 40;

  for (let x = 0; x <= LOGICAL_WIDTH; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, LOGICAL_HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y <= LOGICAL_HEIGHT; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(LOGICAL_WIDTH, y);
    ctx.stroke();
  }

  // Initialization status text
  ctx.fillStyle = "#d4b46a";
  ctx.font = "600 22px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("G0838 Herbarium Theodolite", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 12);

  ctx.fillStyle = "#8ea995";
  ctx.font = "14px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(
    `Canvas initialized (${LOGICAL_WIDTH}×${LOGICAL_HEIGHT}) • Loop active`,
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2 + 16
  );
}

function gameLoop(timestamp) {
  if (!gameState.lastTimestamp) {
    gameState.lastTimestamp = timestamp;
  }

  const dt = Math.min((timestamp - gameState.lastTimestamp) / 1000, 0.1);
  gameState.lastTimestamp = timestamp;

  update(dt);
  render();

  gameState.animationFrameId = window.requestAnimationFrame(gameLoop);
}

function init() {
  if (gameState.initialized) return;
  if (!setupCanvas()) return;

  gameState.initialized = true;
  window.addEventListener("resize", setupCanvas);
  gameState.animationFrameId = window.requestAnimationFrame(gameLoop);
}

window.addEventListener("DOMContentLoaded", init);
