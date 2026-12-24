// G0838 Herbarium Theodolite
// Phase 05: Botanical glass conservatory environment (chasms, platforms, plants, decorative elements)

const LOGICAL_WIDTH = 960;
const LOGICAL_HEIGHT = 640;

const canvas = document.getElementById("game-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;

const gameState = {
  initialized: false,
  lastTimestamp: 0,
  elapsedTime: 0,
  animationFrameId: null,
  selectedNodeId: null,
  selectedPositiveId: null,
  selectedNegativeId: null,
  hoveredNodeId: null,
  theodolite: {
    x: 480,
    y: 590,
    angle: -Math.PI / 2,
    aimX: 480,
    aimY: 320,
    aligned: false
  },
  laserRails: [],
  feedback: {
    text: "",
    color: "#e86f52",
    timer: 0
  },
  currentLevel: 1,
  unlockedLevel: 1,
  score: 0,
  contaminationHits: 0,
  requiredRails: 3,
  alignmentTolerance: 0.14,
  levelTimer: null,
  levelComplete: false,
  levelFailed: false,
  isPaused: false,
  spores: [],
  particles: [],
  audioCtx: null
};

const LEVELS = {
  1: {
    name: "Level 1: Conservatory Entry",
    requiredRails: 3,
    alignmentTolerance: 0.14,
    timeLimit: null,
    instructions: "Level 1: 1) Click a (+) & (−) node   2) Aim theodolite until ALIGNED   3) Click empty space or press SPACE",
    nodes: [
      { id: "node-1", x: 130, y: 460, radius: 18, polarity: "positive", selected: false },
      { id: "node-2", x: 260, y: 265, radius: 18, polarity: "negative", selected: false },
      { id: "node-3", x: 390, y: 425, radius: 18, polarity: "negative", selected: false },
      { id: "node-4", x: 545, y: 215, radius: 18, polarity: "positive", selected: false },
      { id: "node-5", x: 635, y: 375, radius: 18, polarity: "positive", selected: false },
      { id: "node-6", x: 810, y: 275, radius: 18, polarity: "negative", selected: false }
    ],
    spores: []
  },
  2: {
    name: "Level 2: Spore Drift",
    requiredRails: 4,
    alignmentTolerance: 0.10,
    timeLimit: 75,
    instructions: "Level 2: Avoid moving spore clouds when firing rails! Align 4 rails before the countdown ends.",
    nodes: [
      { id: "n2-1", x: 95, y: 465, radius: 17, polarity: "positive", selected: false },
      { id: "n2-2", x: 215, y: 255, radius: 17, polarity: "negative", selected: false },
      { id: "n2-3", x: 335, y: 420, radius: 17, polarity: "positive", selected: false },
      { id: "n2-4", x: 465, y: 205, radius: 17, polarity: "negative", selected: false },
      { id: "n2-5", x: 560, y: 380, radius: 17, polarity: "positive", selected: false },
      { id: "n2-6", x: 695, y: 250, radius: 17, polarity: "negative", selected: false },
      { id: "n2-7", x: 785, y: 445, radius: 17, polarity: "positive", selected: false },
      { id: "n2-8", x: 875, y: 270, radius: 17, polarity: "negative", selected: false }
    ],
    spores: [
      { x: 280, y: 320, vx: 65, vy: 28, radius: 28 },
      { x: 560, y: 260, vx: -55, vy: 42, radius: 32 },
      { x: 740, y: 350, vx: 48, vy: -36, radius: 26 }
    ]
  },
  3: {
    name: "Level 3: Glasshouse Labyrinth",
    requiredRails: 5,
    alignmentTolerance: 0.085,
    timeLimit: 70,
    instructions: "Level 3: 5 non-crossing rails, tighter alignment & faster spore clouds!",
    nodes: [
      { id: "n3-1", x: 85, y: 470, radius: 16, polarity: "positive", selected: false },
      { id: "n3-2", x: 185, y: 230, radius: 16, polarity: "negative", selected: false },
      { id: "n3-3", x: 295, y: 440, radius: 16, polarity: "negative", selected: false },
      { id: "n3-4", x: 390, y: 195, radius: 16, polarity: "positive", selected: false },
      { id: "n3-5", x: 480, y: 365, radius: 16, polarity: "positive", selected: false },
      { id: "n3-6", x: 575, y: 210, radius: 16, polarity: "negative", selected: false },
      { id: "n3-7", x: 665, y: 425, radius: 16, polarity: "negative", selected: false },
      { id: "n3-8", x: 760, y: 235, radius: 16, polarity: "positive", selected: false },
      { id: "n3-9", x: 855, y: 450, radius: 16, polarity: "positive", selected: false },
      { id: "n3-10", x: 890, y: 270, radius: 16, polarity: "negative", selected: false }
    ],
    spores: [
      { x: 220, y: 330, vx: 82, vy: 45, radius: 30 },
      { x: 440, y: 265, vx: -75, vy: 58, radius: 32 },
      { x: 640, y: 310, vx: 70, vy: -60, radius: 28 },
      { x: 800, y: 360, vx: -68, vy: -48, radius: 30 }
    ]
  },
  4: {
    name: "Level 4: Canopy Overgrowth",
    requiredRails: 6,
    alignmentTolerance: 0.075,
    timeLimit: 65,
    instructions: "Level 4: Align 6 rails through dense, fast-moving spore clouds before time runs out!",
    nodes: [
      { id: "n4-1", x: 75, y: 475, radius: 15, polarity: "positive", selected: false },
      { id: "n4-2", x: 160, y: 195, radius: 15, polarity: "negative", selected: false },
      { id: "n4-3", x: 245, y: 440, radius: 15, polarity: "negative", selected: false },
      { id: "n4-4", x: 335, y: 245, radius: 15, polarity: "positive", selected: false },
      { id: "n4-5", x: 425, y: 465, radius: 15, polarity: "positive", selected: false },
      { id: "n4-6", x: 485, y: 175, radius: 15, polarity: "negative", selected: false },
      { id: "n4-7", x: 565, y: 395, radius: 15, polarity: "negative", selected: false },
      { id: "n4-8", x: 645, y: 215, radius: 15, polarity: "positive", selected: false },
      { id: "n4-9", x: 725, y: 455, radius: 15, polarity: "positive", selected: false },
      { id: "n4-10", x: 795, y: 235, radius: 15, polarity: "negative", selected: false },
      { id: "n4-11", x: 870, y: 415, radius: 15, polarity: "positive", selected: false },
      { id: "n4-12", x: 905, y: 195, radius: 15, polarity: "negative", selected: false }
    ],
    spores: [
      { x: 180, y: 320, vx: 105, vy: 62, radius: 30 },
      { x: 360, y: 310, vx: -95, vy: 74, radius: 32 },
      { x: 520, y: 270, vx: 98, vy: -68, radius: 30 },
      { x: 690, y: 340, vx: -102, vy: -60, radius: 32 },
      { x: 830, y: 290, vx: 88, vy: 75, radius: 28 }
    ]
  },
  5: {
    name: "Level 5: Grand Herbarium Championship",
    requiredRails: 7,
    alignmentTolerance: 0.06,
    timeLimit: 60,
    instructions: "Level 5 (Championship): 7 precision rails, strict 60s timer & dense spore cycles!",
    nodes: [
      { id: "n5-1", x: 70, y: 470, radius: 14, polarity: "positive", selected: false },
      { id: "n5-2", x: 135, y: 175, radius: 14, polarity: "negative", selected: false },
      { id: "n5-3", x: 205, y: 415, radius: 14, polarity: "negative", selected: false },
      { id: "n5-4", x: 275, y: 210, radius: 14, polarity: "positive", selected: false },
      { id: "n5-5", x: 345, y: 465, radius: 14, polarity: "positive", selected: false },
      { id: "n5-6", x: 415, y: 165, radius: 14, polarity: "negative", selected: false },
      { id: "n5-7", x: 485, y: 350, radius: 14, polarity: "negative", selected: false },
      { id: "n5-8", x: 550, y: 195, radius: 14, polarity: "positive", selected: false },
      { id: "n5-9", x: 615, y: 455, radius: 14, polarity: "positive", selected: false },
      { id: "n5-10", x: 685, y: 220, radius: 14, polarity: "negative", selected: false },
      { id: "n5-11", x: 750, y: 395, radius: 14, polarity: "negative", selected: false },
      { id: "n5-12", x: 815, y: 175, radius: 14, polarity: "positive", selected: false },
      { id: "n5-13", x: 880, y: 465, radius: 14, polarity: "positive", selected: false },
      { id: "n5-14", x: 910, y: 265, radius: 14, polarity: "negative", selected: false }
    ],
    spores: [
      { x: 150, y: 310, vx: 122, vy: 78, radius: 30 },
      { x: 300, y: 260, vx: -115, vy: 85, radius: 32 },
      { x: 460, y: 310, vx: 118, vy: -82, radius: 32 },
      { x: 610, y: 280, vx: -125, vy: -76, radius: 30 },
      { x: 740, y: 330, vx: 112, vy: 88, radius: 32 },
      { x: 860, y: 240, vx: -108, vy: 80, radius: 28 }
    ]
  }
};

let chargedNodes = LEVELS[1].nodes.map((n) => ({ ...n }));

const conservatoryEnv = {
  platforms: [
    { x: 0, y: 520, w: 230, h: 120 },
    { x: 300, y: 480, w: 180, h: 160 },
    { x: 540, y: 430, w: 170, h: 210 },
    { x: 770, y: 500, w: 190, h: 140 },
    { x: 180, y: 310, w: 160, h: 24 },
    { x: 450, y: 260, w: 190, h: 24 },
    { x: 710, y: 320, w: 150, h: 24 }
  ],
  chasms: [
    { x: 230, y: 520, w: 70, h: 120 },
    { x: 480, y: 480, w: 60, h: 160 },
    { x: 710, y: 500, w: 60, h: 140 }
  ],
  plants: [
    { x: 65, y: 520, scale: 1.1, type: "fern" },
    { x: 150, y: 520, scale: 0.85, type: "dome" },
    { x: 345, y: 480, scale: 1.0, type: "fern" },
    { x: 590, y: 430, scale: 1.15, type: "palm" },
    { x: 855, y: 500, scale: 1.0, type: "fern" },
    { x: 240, y: 310, scale: 0.75, type: "dome" },
    { x: 540, y: 260, scale: 0.9, type: "fern" }
  ],
  vines: [
    { x: 120, length: 95 },
    { x: 390, length: 125 },
    { x: 660, length: 110 },
    { x: 880, length: 85 }
  ]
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

function loadLevel(levelNum) {
  const cfg = LEVELS[levelNum];
  if (!cfg) return;

  if (levelNum > gameState.unlockedLevel) {
    showFeedback(`Level ${levelNum} is locked! Complete Level ${levelNum - 1} first.`, "#e86f52", 2.0);
    return;
  }

  gameState.currentLevel = levelNum;
  gameState.requiredRails = cfg.requiredRails;
  gameState.alignmentTolerance = cfg.alignmentTolerance;
  gameState.levelTimer = cfg.timeLimit;
  gameState.levelComplete = false;
  gameState.levelFailed = false;
  gameState.isPaused = false;
  gameState.contaminationHits = 0;
  gameState.laserRails = [];
  gameState.selectedNodeId = null;
  gameState.selectedPositiveId = null;
  gameState.selectedNegativeId = null;
  gameState.hoveredNodeId = null;
  gameState.theodolite.aligned = false;

  chargedNodes = cfg.nodes.map((n) => ({ ...n, selected: false }));
  gameState.spores = cfg.spores.map((s) => ({ ...s }));
  showFeedback(cfg.name, "#d4b46a", 2.0);
}

function playSound(type) {
  try {
    if (!gameState.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      gameState.audioCtx = new AudioCtx();
    }
    if (gameState.audioCtx.state === "suspended") {
      gameState.audioCtx.resume();
    }

    const ctxAudio = gameState.audioCtx;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.connect(gain);
    gain.connect(ctxAudio.destination);

    const now = ctxAudio.currentTime;
    if (type === "select") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === "rail") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === "error") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(130, now + 0.16);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === "win") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.start(now);
      osc.stop(now + 0.42);
    }
  } catch (_) {}
}

function spawnParticles(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 40 + Math.random() * 90;
    gameState.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
      color,
      size: 2 + Math.random() * 2.5
    });
  }
}

function updateParticles(dt) {
  for (let i = gameState.particles.length - 1; i >= 0; i--) {
    const p = gameState.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) {
      gameState.particles.splice(i, 1);
    }
  }
}

function drawParticles() {
  for (const p of gameState.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function updateSpores(dt) {
  for (const spore of gameState.spores) {
    spore.x += spore.vx * dt;
    spore.y += spore.vy * dt;

    if (spore.x - spore.radius < 40 || spore.x + spore.radius > LOGICAL_WIDTH - 40) {
      spore.vx *= -1;
      spore.x = Math.max(40 + spore.radius, Math.min(LOGICAL_WIDTH - 40 - spore.radius, spore.x));
    }
    if (spore.y - spore.radius < 70 || spore.y + spore.radius > LOGICAL_HEIGHT - 80) {
      spore.vy *= -1;
      spore.y = Math.max(70 + spore.radius, Math.min(LOGICAL_HEIGHT - 80 - spore.radius, spore.y));
    }
  }
}

function update(dt) {
  if (gameState.isPaused) return;

  gameState.elapsedTime += dt;
  if (gameState.feedback.timer > 0) {
    gameState.feedback.timer = Math.max(0, gameState.feedback.timer - dt);
  }

  if (!gameState.levelComplete && !gameState.levelFailed) {
    updateSpores(dt);
    updateParticles(dt);
    if (gameState.levelTimer !== null) {
      gameState.levelTimer = Math.max(0, gameState.levelTimer - dt);
      if (gameState.levelTimer <= 0) {
        gameState.levelFailed = true;
        showFeedback("Time expired! Spore contamination overwhelmed the conservatory.", "#e86f52", 3.0);
      }
    }
  }
}

function drawConservatoryBackground() {
  // Deep glasshouse night-emerald gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
  bgGrad.addColorStop(0, "#0b1711");
  bgGrad.addColorStop(0.55, "#11241a");
  bgGrad.addColorStop(1, "#070e0a");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Soft conservatory light shafts
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const startX = 140 + i * 280;
    const beamGrad = ctx.createLinearGradient(startX, 0, startX + 120, LOGICAL_HEIGHT);
    beamGrad.addColorStop(0, "rgba(130, 210, 165, 0.08)");
    beamGrad.addColorStop(1, "rgba(130, 210, 165, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(startX, 0);
    ctx.lineTo(startX + 120, 0);
    ctx.lineTo(startX + 240, LOGICAL_HEIGHT);
    ctx.lineTo(startX + 40, LOGICAL_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Glasshouse ironwork arches & mullions
  ctx.strokeStyle = "rgba(42, 68, 52, 0.55)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= LOGICAL_WIDTH; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, LOGICAL_HEIGHT);
    ctx.stroke();
  }
  for (let y = 80; y < LOGICAL_HEIGHT; y += 120) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(LOGICAL_WIDTH, y);
    ctx.stroke();
  }

  // Arched conservatory roof ribs
  ctx.strokeStyle = "rgba(155, 130, 74, 0.25)";
  ctx.lineWidth = 3;
  for (let cx = 160; cx < LOGICAL_WIDTH; cx += 320) {
    ctx.beginPath();
    ctx.arc(cx, 120, 160, Math.PI, 0);
    ctx.stroke();
  }
}

function drawChasms() {
  for (const chasm of conservatoryEnv.chasms) {
    const abyssGrad = ctx.createLinearGradient(0, chasm.y, 0, LOGICAL_HEIGHT);
    abyssGrad.addColorStop(0, "#050907");
    abyssGrad.addColorStop(1, "#020403");
    ctx.fillStyle = abyssGrad;
    ctx.fillRect(chasm.x, chasm.y, chasm.w, chasm.h);

    // Subtle chasm mist
    const mistGrad = ctx.createLinearGradient(0, LOGICAL_HEIGHT - 60, 0, LOGICAL_HEIGHT);
    mistGrad.addColorStop(0, "rgba(76, 195, 138, 0)");
    mistGrad.addColorStop(1, "rgba(76, 195, 138, 0.12)");
    ctx.fillStyle = mistGrad;
    ctx.fillRect(chasm.x, LOGICAL_HEIGHT - 60, chasm.w, 60);
  }
}

function drawPlatforms() {
  for (const p of conservatoryEnv.platforms) {
    // Stone/iron platform body
    const platGrad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    platGrad.addColorStop(0, "#1c3326");
    platGrad.addColorStop(1, "#0e1a13");
    ctx.fillStyle = platGrad;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Brass top rim
    ctx.fillStyle = "#9b824a";
    ctx.fillRect(p.x, p.y, p.w, 4);

    // Ironwork border
    ctx.strokeStyle = "#2b4736";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
  }
}

function drawPlant(plant) {
  ctx.save();
  ctx.translate(plant.x, plant.y);
  ctx.scale(plant.scale, plant.scale);

  if (plant.type === "fern") {
    // Terracotta/brass planter
    ctx.fillStyle = "#5c4829";
    ctx.fillRect(-14, -18, 28, 18);
    ctx.fillStyle = "#9b824a";
    ctx.fillRect(-16, -20, 32, 4);

    // Fern fronds
    ctx.strokeStyle = "#3fa36c";
    ctx.lineWidth = 3;
    const angles = [-0.9, -0.45, 0, 0.45, 0.9];
    for (const a of angles) {
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.quadraticCurveTo(Math.sin(a) * 18, -42, Math.sin(a) * 32, -52 + Math.abs(a) * 12);
      ctx.stroke();
    }
  } else if (plant.type === "palm") {
    ctx.fillStyle = "#4d3c22";
    ctx.fillRect(-16, -22, 32, 22);
    ctx.strokeStyle = "#2f8556";
    ctx.lineWidth = 3.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.quadraticCurveTo(i * 12, -62, i * 26, -68 + Math.abs(i) * 8);
      ctx.stroke();
    }
  } else if (plant.type === "dome") {
    // Glass specimen bell jar
    ctx.fillStyle = "#3d321d";
    ctx.fillRect(-14, -8, 28, 8);
    ctx.fillStyle = "rgba(130, 220, 175, 0.16)";
    ctx.strokeStyle = "rgba(212, 180, 106, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -8, 12, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing specimen inside
    ctx.fillStyle = "#4cc38a";
    ctx.beginPath();
    ctx.arc(0, -14, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawVines() {
  ctx.strokeStyle = "rgba(63, 163, 108, 0.45)";
  ctx.lineWidth = 2;
  for (const vine of conservatoryEnv.vines) {
    const sway = Math.sin(gameState.elapsedTime * 1.2 + vine.x * 0.01) * 6;
    ctx.beginPath();
    ctx.moveTo(vine.x, 0);
    ctx.quadraticCurveTo(vine.x + sway, vine.length * 0.5, vine.x + sway * 1.4, vine.length);
    ctx.stroke();
  }
}

function drawChargedNodes() {
  const pulse = 0.5 + 0.5 * Math.sin(gameState.elapsedTime * 3.5);

  for (const node of chargedNodes) {
    const isPositive = node.polarity === "positive";
    const baseColor = isPositive ? "#e86f52" : "#38c9b0";
    const glowColor = isPositive ? "rgba(232, 111, 82, 0.35)" : "rgba(56, 201, 176, 0.35)";
    const isHovered = gameState.hoveredNodeId === node.id;

    ctx.save();
    ctx.translate(node.x, node.y);

    // Outer ambient glow
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(0, 0, node.radius + 7 + pulse * 3, 0, Math.PI * 2);
    ctx.fill();

    // Selection ring
    if (node.selected) {
      ctx.strokeStyle = "#f4e2a1";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, node.radius + 10, gameState.elapsedTime, gameState.elapsedTime + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (isHovered) {
      ctx.strokeStyle = "rgba(228, 239, 230, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, node.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Node core
    ctx.fillStyle = "#101e16";
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = node.selected ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, node.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Polarity symbol (+ or -)
    ctx.fillStyle = isPositive ? "#ffb099" : "#8cf5e3";
    ctx.font = "bold 20px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isPositive ? "+" : "−", 0, 1);

    ctx.restore();
  }
}

function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = LOGICAL_WIDTH / rect.width;
  const scaleY = LOGICAL_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY
  };
}

function findNodeAt(x, y) {
  for (let i = chargedNodes.length - 1; i >= 0; i--) {
    const node = chargedNodes[i];
    const dx = x - node.x;
    const dy = y - node.y;
    if (dx * dx + dy * dy <= (node.radius + 6) * (node.radius + 6)) {
      return node;
    }
  }
  return null;
}

function updateTheodoliteAlignment() {
  const { positive, negative } = getSelectedNodes();
  const theo = gameState.theodolite;

  if (!positive || !negative) {
    theo.aligned = false;
    return;
  }

  const midX = (positive.x + negative.x) / 2;
  const midY = (positive.y + negative.y) / 2;
  const targetAngle = Math.atan2(midY - theo.y, midX - theo.x);

  let diff = Math.abs(theo.angle - targetAngle);
  if (diff > Math.PI) diff = Math.PI * 2 - diff;

  theo.aligned = diff <= gameState.alignmentTolerance;
}

function handleCanvasMouseMove(event) {
  const pos = getCanvasCoords(event);
  const hit = findNodeAt(pos.x, pos.y);
  gameState.hoveredNodeId = hit ? hit.id : null;
  canvas.style.cursor = hit ? "pointer" : "crosshair";

  gameState.theodolite.aimX = pos.x;
  gameState.theodolite.aimY = pos.y;
  gameState.theodolite.angle = Math.atan2(
    pos.y - gameState.theodolite.y,
    pos.x - gameState.theodolite.x
  );
  updateTheodoliteAlignment();
}

function getSelectedNodes() {
  const pos = chargedNodes.find((n) => n.id === gameState.selectedPositiveId) || null;
  const neg = chargedNodes.find((n) => n.id === gameState.selectedNegativeId) || null;
  return { positive: pos, negative: neg };
}

function hasValidChargePair() {
  const { positive, negative } = getSelectedNodes();
  return Boolean(positive && negative);
}

function syncNodeSelectionFlags() {
  for (const node of chargedNodes) {
    node.selected =
      node.id === gameState.selectedPositiveId || node.id === gameState.selectedNegativeId;
  }
}

function showFeedback(text, color = "#e86f52", duration = 2.2) {
  gameState.feedback.text = text;
  gameState.feedback.color = color;
  gameState.feedback.timer = duration;
}

function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) =>
    (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (
    ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
    ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)
  );
}

function doesRailCollide(x1, y1, x2, y2, positiveId, negativeId) {
  for (const rail of gameState.laserRails) {
    // Allow sharing a node endpoint without counting as a crossing collision
    if (rail.positiveId === positiveId || rail.negativeId === negativeId) {
      continue;
    }
    if (segmentsIntersect(x1, y1, x2, y2, rail.x1, rail.y1, rail.x2, rail.y2)) {
      return true;
    }
  }
  return false;
}

function segmentHitsCircle(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return false;
  let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;
  const distSq = (cx - closestX) * (cx - closestX) + (cy - closestY) * (cy - closestY);
  return distSq <= r * r;
}

function createLaserRail() {
  if (gameState.isPaused || gameState.levelComplete || gameState.levelFailed) return false;
  if (!hasValidChargePair()) {
    showFeedback("Select one + and one − node to form a rail.", "#d4b46a", 1.8);
    return false;
  }
  if (!gameState.theodolite.aligned) {
    showFeedback("Align the theodolite with the selected pair first.", "#d4b46a", 1.8);
    return false;
  }

  const { positive, negative } = getSelectedNodes();
  if (positive.polarity === negative.polarity) {
    showFeedback("Cannot connect two identically charged nodes!", "#e86f52", 2.2);
    return false;
  }

  const exists = gameState.laserRails.some(
    (r) => r.positiveId === positive.id && r.negativeId === negative.id
  );
  if (exists) {
    showFeedback("Laser rail already exists between these nodes.", "#d4b46a", 1.8);
    return false;
  }

  if (doesRailCollide(positive.x, positive.y, negative.x, negative.y, positive.id, negative.id)) {
    showFeedback("Rail collision! Cannot cross an existing laser rail.", "#e86f52", 2.4);
    return false;
  }

  for (const spore of gameState.spores) {
    if (segmentHitsCircle(positive.x, positive.y, negative.x, negative.y, spore.x, spore.y, spore.radius)) {
      gameState.contaminationHits += 1;
      playSound("error");
      spawnParticles(spore.x, spore.y, "#b86bff", 12);
      showFeedback("Spore contamination! Wait for spore cloud to drift clear.", "#b86bff", 2.2);
      return false;
    }
  }

  gameState.laserRails.push({
    id: `rail-${gameState.laserRails.length + 1}`,
    positiveId: positive.id,
    negativeId: negative.id,
    x1: positive.x,
    y1: positive.y,
    x2: negative.x,
    y2: negative.y
  });

  // Clear selection so player can immediately select the next pair
  gameState.selectedPositiveId = null;
  gameState.selectedNegativeId = null;
  gameState.selectedNodeId = null;
  gameState.score += 100 * gameState.currentLevel;
  playSound("rail");
  spawnParticles((positive.x + negative.x) / 2, (positive.y + negative.y) / 2, "#4cc38a", 16);
  syncNodeSelectionFlags();
  updateTheodoliteAlignment();
  checkLevelCompletion();
  if (!gameState.levelComplete) {
    showFeedback("Laser rail established!", "#4cc38a", 1.4);
  }
  return true;
}

function checkLevelCompletion() {
  if (gameState.laserRails.length >= gameState.requiredRails) {
    gameState.levelComplete = true;
    if (gameState.levelTimer !== null) {
      gameState.score += Math.ceil(gameState.levelTimer) * 10;
    }
    const nextLevel = gameState.currentLevel + 1;
    if (LEVELS[nextLevel] && gameState.unlockedLevel < nextLevel) {
      gameState.unlockedLevel = nextLevel;
      try {
        localStorage.setItem("g0838_unlocked_level", String(gameState.unlockedLevel));
      } catch (_) {}
    }
    showFeedback(`Level ${gameState.currentLevel} Complete!`, "#4cc38a", 3.0);
    playSound("win");
  }
}

function handleCanvasClick(event) {
  if (gameState.isPaused || gameState.levelComplete || gameState.levelFailed) return;
  const pos = getCanvasCoords(event);
  const hit = findNodeAt(pos.x, pos.y);
  if (!hit) {
    createLaserRail();
    return;
  }

  if (hit.polarity === "positive") {
    if (gameState.selectedPositiveId && gameState.selectedPositiveId !== hit.id) {
      showFeedback("Same polarity (+): switched positive node.", "#d4b46a", 1.5);
    }
    gameState.selectedPositiveId =
      gameState.selectedPositiveId === hit.id ? null : hit.id;
  } else if (hit.polarity === "negative") {
    if (gameState.selectedNegativeId && gameState.selectedNegativeId !== hit.id) {
      showFeedback("Same polarity (−): switched negative node.", "#d4b46a", 1.5);
    }
    gameState.selectedNegativeId =
      gameState.selectedNegativeId === hit.id ? null : hit.id;
  }

  syncNodeSelectionFlags();
  gameState.selectedNodeId = hit.selected ? hit.id : null;
  playSound("select");
  updateTheodoliteAlignment();
}

function drawChargePairStatus() {
  const { positive, negative } = getSelectedNodes();

  if (positive && negative) {
    ctx.save();
    ctx.strokeStyle = "rgba(212, 180, 106, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(positive.x, positive.y);
    ctx.lineTo(negative.x, negative.y);
    ctx.stroke();
    ctx.restore();
  }

  // Compact charge selection status pill
  ctx.save();
  ctx.fillStyle = "rgba(13, 24, 18, 0.85)";
  ctx.strokeStyle = hasValidChargePair() ? "#4cc38a" : "#283f31";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(14, 14, 230, 32, 6);
  ctx.fill();
  ctx.stroke();

  ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = positive ? "#ffb099" : "#6c8273";
  ctx.fillText(`+ ${positive ? positive.id : "none"}`, 24, 30);

  ctx.fillStyle = negative ? "#8cf5e3" : "#6c8273";
  ctx.fillText(`− ${negative ? negative.id : "none"}`, 125, 30);
  ctx.restore();
}

function drawTheodolite() {
  const theo = gameState.theodolite;

  ctx.save();
  ctx.translate(theo.x, theo.y);

  // Aiming sightline from theodolite
  const rayLen = 680;
  ctx.strokeStyle = theo.aligned
    ? "rgba(76, 195, 138, 0.7)"
    : "rgba(212, 180, 106, 0.28)";
  ctx.lineWidth = theo.aligned ? 2 : 1;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(theo.angle) * rayLen, Math.sin(theo.angle) * rayLen);
  ctx.stroke();
  ctx.setLineDash([]);

  // Brass tripod legs
  ctx.strokeStyle = "#8a703b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-18, 36);
  ctx.moveTo(0, 0);
  ctx.lineTo(18, 36);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 38);
  ctx.stroke();

  // Degree reticle ring
  ctx.strokeStyle = theo.aligned ? "#4cc38a" : "#d4b46a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating optical barrel
  ctx.rotate(theo.angle);
  ctx.fillStyle = "#b8964f";
  ctx.fillRect(-8, -5, 28, 10);
  ctx.fillStyle = theo.aligned ? "#4cc38a" : "#e8d297";
  ctx.fillRect(18, -4, 6, 8);

  ctx.restore();

  // Angle readout next to charge pill
  const deg = Math.round(((theo.angle * 180) / Math.PI + 360) % 360);
  ctx.save();
  ctx.fillStyle = theo.aligned ? "#4cc38a" : "#d4b46a";
  ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Theodolite: ${deg}°${theo.aligned ? " • ALIGNED" : ""}`, 260, 34);
  ctx.restore();
}

function drawLaserRails() {
  for (const rail of gameState.laserRails) {
    ctx.save();

    // Outer laser glow
    ctx.strokeStyle = "rgba(76, 195, 138, 0.35)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(rail.x1, rail.y1);
    ctx.lineTo(rail.x2, rail.y2);
    ctx.stroke();

    // Mid laser beam
    ctx.strokeStyle = "#4cc38a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rail.x1, rail.y1);
    ctx.lineTo(rail.x2, rail.y2);
    ctx.stroke();

    // Crisp bright core
    ctx.strokeStyle = "#d9fff0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rail.x1, rail.y1);
    ctx.lineTo(rail.x2, rail.y2);
    ctx.stroke();

    ctx.restore();
  }
}

function drawFeedbackBanner() {
  if (gameState.feedback.timer <= 0 || !gameState.feedback.text) return;

  ctx.save();
  const alpha = Math.min(1, gameState.feedback.timer * 1.5);
  ctx.globalAlpha = alpha;

  const text = gameState.feedback.text;
  ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
  const textWidth = ctx.measureText(text).width;
  const boxW = textWidth + 32;
  const boxX = (LOGICAL_WIDTH - boxW) / 2;
  const boxY = 54;

  ctx.fillStyle = "rgba(10, 19, 14, 0.92)";
  ctx.strokeStyle = gameState.feedback.color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, 30, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = gameState.feedback.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, LOGICAL_WIDTH / 2, boxY + 15);
  ctx.restore();
}

function drawSpores() {
  for (const spore of gameState.spores) {
    ctx.save();
    const grad = ctx.createRadialGradient(
      spore.x,
      spore.y,
      spore.radius * 0.2,
      spore.x,
      spore.y,
      spore.radius
    );
    grad.addColorStop(0, "rgba(184, 107, 255, 0.55)");
    grad.addColorStop(0.65, "rgba(130, 72, 200, 0.28)");
    grad.addColorStop(1, "rgba(130, 72, 200, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(spore.x, spore.y, spore.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(210, 155, 255, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(spore.x, spore.y, spore.radius * 0.78, gameState.elapsedTime, gameState.elapsedTime + Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBeginnerInstructions() {
  const cfg = LEVELS[gameState.currentLevel];
  ctx.save();
  ctx.fillStyle = "rgba(10, 19, 14, 0.86)";
  ctx.strokeStyle = "#283f31";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(14, LOGICAL_HEIGHT - 42, LOGICAL_WIDTH - 28, 28, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#b8cfc0";
  ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(cfg ? cfg.instructions : "", 26, LOGICAL_HEIGHT - 28);

  ctx.fillStyle = "#d4b46a";
  ctx.textAlign = "right";
  ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
  const timerText =
    gameState.levelTimer !== null ? `Time: ${Math.ceil(gameState.levelTimer)}s  •  ` : "";
  ctx.fillText(
    `${timerText}Rails: ${gameState.laserRails.length} / ${gameState.requiredRails}`,
    LOGICAL_WIDTH - 26,
    LOGICAL_HEIGHT - 28
  );
  ctx.restore();
}

function drawLevelCompleteOverlay() {
  if (gameState.isPaused && !gameState.levelComplete && !gameState.levelFailed) {
    ctx.save();
    ctx.fillStyle = "rgba(7, 14, 10, 0.72)";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.fillStyle = "#13231a";
    ctx.strokeStyle = "#d4b46a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(LOGICAL_WIDTH / 2 - 200, LOGICAL_HEIGHT / 2 - 65, 400, 130, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#d4b46a";
    ctx.font = "bold 24px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 18);

    ctx.fillStyle = "#b8cfc0";
    ctx.font = "14px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("Press P or ESC to resume  •  R to restart", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 18);
    ctx.restore();
    return;
  }

  if (!gameState.levelComplete && !gameState.levelFailed) return;

  const isChampionshipWin = gameState.levelComplete && gameState.currentLevel === 5;

  ctx.save();
  ctx.fillStyle = "rgba(7, 14, 10, 0.72)";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.fillStyle = "#13231a";
  ctx.strokeStyle = gameState.levelFailed ? "#e86f52" : "#4cc38a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(LOGICAL_WIDTH / 2 - 230, LOGICAL_HEIGHT / 2 - 85, 460, 170, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = gameState.levelFailed ? "#e86f52" : "#d4b46a";
  ctx.font = "bold 24px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    gameState.levelFailed
      ? `Game Over — Level ${gameState.currentLevel}`
      : isChampionshipWin
        ? "Grand Herbarium Victory!"
        : `Level ${gameState.currentLevel} Complete!`,
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2 - 34
  );

  ctx.fillStyle = "#e4efe6";
  ctx.font = "600 15px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(`Score: ${gameState.score}`, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 2);

  ctx.fillStyle = "#b8cfc0";
  ctx.font = "13px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(
    gameState.levelFailed
      ? "Countdown expired! Press R for instant restart."
      : isChampionshipWin
        ? "All 5 conservatory levels mastered! Press R to replay or 1 for Level 1."
        : "Press N for Next Level or R to replay.",
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2 + 36
  );
  ctx.restore();
}

function drawLevelBadges() {
  ctx.save();
  const startX = LOGICAL_WIDTH - 190;
  const y = 14;
  ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let lvl = 1; lvl <= 5; lvl++) {
    const x = startX + (lvl - 1) * 36;
    const isCurrent = lvl === gameState.currentLevel;
    const isUnlocked = lvl <= gameState.unlockedLevel;

    ctx.fillStyle = isCurrent
      ? "#4cc38a"
      : isUnlocked
        ? "rgba(24, 44, 32, 0.9)"
        : "rgba(10, 18, 13, 0.7)";
    ctx.strokeStyle = isCurrent
      ? "#d9fff0"
      : isUnlocked
        ? "#9b824a"
        : "#283f31";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.roundRect(x, y, 28, 28, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCurrent
      ? "#08100b"
      : isUnlocked
        ? "#e4efe6"
        : "#5c7063";
    ctx.fillText(isUnlocked ? String(lvl) : "🔒", x + 14, y + 14);
  }
  ctx.restore();
}

function render() {
  if (!ctx) return;

  drawConservatoryBackground();
  drawVines();
  drawChasms();
  drawPlatforms();

  for (const plant of conservatoryEnv.plants) {
    drawPlant(plant);
  }

  drawLaserRails();
  drawParticles();
  drawSpores();
  drawChargePairStatus();
  drawLevelBadges();
  drawChargedNodes();
  drawTheodolite();
  drawBeginnerInstructions();
  drawFeedbackBanner();
  drawLevelCompleteOverlay();
}

function updateHUD() {
  const levelEl = document.getElementById("hud-level");
  const scoreEl = document.getElementById("hud-score");
  const timerEl = document.getElementById("hud-timer");
  const connEl = document.getElementById("hud-connections");
  const contEl = document.getElementById("hud-contamination");

  if (levelEl) levelEl.textContent = `${gameState.currentLevel} / 5`;
  if (scoreEl) scoreEl.textContent = String(gameState.score);
  if (timerEl) {
    timerEl.textContent =
      gameState.levelTimer !== null ? `${Math.ceil(gameState.levelTimer)}s` : "∞";
  }
  if (connEl) {
    connEl.textContent = `${gameState.laserRails.length} / ${gameState.requiredRails}`;
  }
  if (contEl) {
    contEl.classList.remove("status-clear", "status-risk", "status-alert");
    if (gameState.levelFailed) {
      contEl.textContent = "OVERWHELMED";
      contEl.classList.add("status-alert");
    } else if (gameState.spores.length > 0) {
      contEl.textContent =
        gameState.contaminationHits > 0
          ? `RISK (${gameState.contaminationHits})`
          : "ACTIVE";
      contEl.classList.add(gameState.contaminationHits > 0 ? "status-alert" : "status-risk");
    } else {
      contEl.textContent = "CLEAR";
      contEl.classList.add("status-clear");
    }
  }
}

function gameLoop(timestamp) {
  if (!gameState.lastTimestamp) {
    gameState.lastTimestamp = timestamp;
  }

  const dt = Math.min((timestamp - gameState.lastTimestamp) / 1000, 0.1);
  gameState.lastTimestamp = timestamp;

  update(dt);
  updateHUD();
  render();

  gameState.animationFrameId = window.requestAnimationFrame(gameLoop);
}

function init() {
  if (gameState.initialized) return;
  if (!setupCanvas()) return;

  gameState.initialized = true;
  window.addEventListener("resize", setupCanvas);
  canvas.addEventListener("mousemove", handleCanvasMouseMove);
  canvas.addEventListener("click", handleCanvasClick);
  window.addEventListener("keydown", (event) => {
    if (event.code === "Space" || event.code === "Enter") {
      if (createLaserRail()) {
        event.preventDefault();
      }
    } else if (event.key === "n" || event.key === "N") {
      if (gameState.levelComplete && LEVELS[gameState.currentLevel + 1]) {
        loadLevel(gameState.currentLevel + 1);
      }
    } else if (event.key === "p" || event.key === "P" || event.code === "Escape") {
      if (!gameState.levelComplete && !gameState.levelFailed) {
        gameState.isPaused = !gameState.isPaused;
      }
    } else if (event.key === "r" || event.key === "R") {
      loadLevel(gameState.currentLevel);
    } else if (
      event.key === "1" ||
      event.key === "2" ||
      event.key === "3" ||
      event.key === "4" ||
      event.key === "5"
    ) {
      loadLevel(Number(event.key));
    }
  });
  try {
    const saved = Number(localStorage.getItem("g0838_unlocked_level"));
    if (saved >= 1 && saved <= 5) {
      gameState.unlockedLevel = saved;
    }
  } catch (_) {}
  loadLevel(1);
  gameState.animationFrameId = window.requestAnimationFrame(gameLoop);
}

window.addEventListener("DOMContentLoaded", init);
