// main.js — The Clockwork Conservatory: game state machine and loop.
// Screens: level select → playing → paused / scene won / time up → final
// tally. Clicking either picture marks a difference on both; a wrong click
// costs five seconds and breaks the streak. Hints pulse around the general
// area of a hidden difference, never its exact spot.

import { SCENES, alteredObjects, PANEL_W, PANEL_H } from "./scenes.js";
import {
  drawPanel, drawFoundRing, drawWrongCross, drawHintPulse, drawReticle,
} from "./render.js";
import {
  VIEW_W, VIEW_H, PANEL_Y, LEFT_X, RIGHT_X,
  drawFrame, drawTopBar, drawTimerBar, drawBottomBar, drawPopups,
  drawCaption, drawLevelSelect, drawPause, drawSceneWon, drawTimeUp,
  drawFinalTally,
} from "./hud.js";
import {
  playFindChime, playWrongBuzz, playHintShimmer, playTickTock,
  playSceneWin, playTimeUp, playButtonClick, toggleMute, isMuted,
} from "./audio.js";
import { attachInput } from "./input.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const WRONG_PENALTY_SECONDS = 5;
const HINT_COOLDOWN_SECONDS = 6;
const HINT_PULSE_SECONDS = 3.2;

const state = {
  screen: "levels",           // levels | playing | paused | won | timeup | final
  sceneIndex: 0,
  scene: SCENES[0],
  altered: [],
  found: new Set(),
  foundCount: 0,
  total: 0,
  timeLeft: 0,
  score: 0,
  sceneScore: 0,
  streak: 0,
  bestStreak: 0,
  hintsLeft: 0,
  hintCooldown: 0,
  hintTarget: null,           // {x, y, life} in panel space
  caption: "",
  captionLife: 0,
  shake: 0,
  muted: false,
  progress: SCENES.map(() => 0),
  reticle: { x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  hover: null,
};

let particles = [];
let wrongMarks = [];
let popups = [];
let levelCards = [];
let hintButton = null;
let lastWholeSecond = -1;

function startScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.scene = SCENES[index];
  state.altered = alteredObjects(state.scene);
  state.found = new Set();
  state.foundCount = 0;
  state.total = state.scene.differences.length;
  state.timeLeft = state.scene.seconds;
  state.hintsLeft = state.scene.hints;
  state.hintCooldown = 0;
  state.hintTarget = null;
  state.streak = 0;
  state.sceneScore = 0;
  if (!keepScore) { state.score = 0; state.bestStreak = 0; }
  state.caption = `${state.scene.name} — ${state.total} differences are hiding`;
  state.captionLife = 3.4;
  state.reticle = { x: PANEL_W / 2, y: PANEL_H / 2, active: false };
  particles = []; wrongMarks = []; popups = [];
  lastWholeSecond = -1;
  state.screen = "playing";
}

function burstParticles(panelX, x, y) {
  const colors = ["#ffd65a", "#ffe9a8", "#7fc46a", "#ffffff", "#e58bb1"];
  for (let i = 0; i < 26; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 150;
    particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      life: 0.9 + Math.random() * 0.5, age: 0,
      size: 2.5 + Math.random() * 3.5,
      color: colors[i % colors.length],
    });
  }
}

function addPopup(x, y, text, color = "#ffd65a", size = 27) {
  popups.push({ x, y, text, color, size, life: 1.4 });
}

// The heart of the game: a click (or reticle mark) in panel space.
function markAt(panelX, x, y) {
  if (state.screen !== "playing") return;
  let best = null, bestDist = Infinity;
  state.scene.differences.forEach((diff, i) => {
    if (state.found.has(i)) return;
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d <= diff.r + 14 && d < bestDist) { best = i; bestDist = d; }
  });

  if (best === null) {
    // Wrong guess: time penalty, broken streak, shake and a red cross.
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_SECONDS);
    state.shake = 0.35;
    wrongMarks.push({ panelX, x, y, life: 0.9 });
    addPopup(panelX + x, PANEL_Y + y - 34, `−${WRONG_PENALTY_SECONDS}s`, "#ff9a8a", 24);
    playWrongBuzz();
    if (state.timeLeft <= 0) endScene(false);
    return;
  }

  const diff = state.scene.differences[best];
  state.found.add(best);
  state.foundCount += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = 100 + (state.streak - 1) * 50;
  state.score += points;
  state.sceneScore += points;
  state.caption = `Found: ${diff.label}`;
  state.captionLife = 3.2;
  if (state.hintTarget && state.hintTarget.index === best) state.hintTarget = null;
  burstParticles(LEFT_X, diff.x, diff.y);
  burstParticles(RIGHT_X, diff.x, diff.y);
  addPopup(panelX + diff.x, PANEL_Y + diff.y - diff.r - 16, `+${points}`);
  playFindChime(state.streak - 1);

  if (state.foundCount >= state.total) endScene(true);
}

function endScene(won) {
  if (won) {
    const timeBonus = Math.ceil(state.timeLeft) * 10;
    state.score += timeBonus;
    state.sceneScore += timeBonus;
    const frac = state.timeLeft / state.scene.seconds;
    const stars = frac > 0.45 ? 3 : frac > 0.2 ? 2 : 1;
    state.progress[state.sceneIndex] = Math.max(state.progress[state.sceneIndex], stars);
    state.wonStars = stars;
    state.screen = "won";
    playSceneWin();
  } else {
    state.screen = "timeup";
    playTimeUp();
  }
}

function useHint() {
  if (state.screen !== "playing") return;
  if (state.hintsLeft <= 0 || state.hintCooldown > 0) return;
  const hidden = state.scene.differences
    .map((diff, i) => ({ diff, i }))
    .filter(({ i }) => !state.found.has(i));
  if (hidden.length === 0) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  // Offset the pulse centre so the hint says "around here", not "exactly here".
  const angle = Math.random() * Math.PI * 2;
  const offset = 26 + Math.random() * 30;
  state.hintTarget = {
    index: pick.i,
    x: Math.max(70, Math.min(PANEL_W - 70, pick.diff.x + Math.cos(angle) * offset)),
    y: Math.max(70, Math.min(PANEL_H - 70, pick.diff.y + Math.sin(angle) * offset)),
    life: HINT_PULSE_SECONDS,
  };
  state.hintsLeft -= 1;
  state.hintCooldown = HINT_COOLDOWN_SECONDS;
  state.caption = "the blue ring breathes near something that changed…";
  state.captionLife = 3;
  playHintShimmer();
}

function advanceAfterWin() {
  playButtonClick();
  if (state.sceneIndex >= SCENES.length - 1) state.screen = "final";
  else startScene(state.sceneIndex + 1);
}

function inside(point, rect) {
  return rect && point.x >= rect.x && point.x <= rect.x + rect.w &&
    point.y >= rect.y && point.y <= rect.y + rect.h;
}

const input = attachInput(canvas, {
  onHover(x, y) { state.hover = { x, y }; },
  onPointer(x, y) {
    if (state.screen === "levels") {
      const card = levelCards.find((c) => inside({ x, y }, c));
      if (card) { playButtonClick(); startScene(card.index, false); }
      return;
    }
    if (state.screen === "paused") { state.screen = "playing"; return; }
    if (state.screen === "won") { advanceAfterWin(); return; }
    if (state.screen === "timeup") { playButtonClick(); startScene(state.sceneIndex); return; }
    if (state.screen === "final") { playButtonClick(); state.screen = "levels"; return; }
    // playing
    if (inside({ x, y }, hintButton)) { useHint(); return; }
    for (const panelX of [LEFT_X, RIGHT_X]) {
      if (x >= panelX && x <= panelX + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
        state.reticle.active = false;
        markAt(panelX, x - panelX, y - PANEL_Y);
        return;
      }
    }
  },
  onKey(key) {
    if (key === "m") { state.muted = toggleMute(); return; }
    if (state.screen === "levels") {
      const n = Number(key);
      if (n >= 1 && n <= SCENES.length) { playButtonClick(); startScene(n - 1, false); }
      return;
    }
    if (key === "escape") { state.screen = "levels"; return; }
    if (key === "p") {
      if (state.screen === "playing") state.screen = "paused";
      else if (state.screen === "paused") state.screen = "playing";
      return;
    }
    if (key === "r" && state.screen !== "final") { startScene(state.sceneIndex); return; }
    if (state.screen === "won" && (key === "enter" || key === " ")) { advanceAfterWin(); return; }
    if (state.screen === "timeup" && (key === "enter" || key === " ")) {
      startScene(state.sceneIndex); return;
    }
    if (state.screen === "final" && (key === "enter" || key === " ")) {
      state.screen = "levels"; return;
    }
    if (state.screen !== "playing") return;
    if (key === "h") useHint();
    if (key.startsWith("arrow") || "wasd".includes(key)) state.reticle.active = true;
    if (key === "enter" || key === " ") {
      state.reticle.active = true;
      markAt(LEFT_X, state.reticle.x, state.reticle.y);
    }
  },
});

function update(dt) {
  if (state.screen === "playing") {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) playTickTock();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; endScene(false); }
    state.hintCooldown = Math.max(0, state.hintCooldown - dt);
    if (state.hintTarget) {
      state.hintTarget.life -= dt;
      if (state.hintTarget.life <= 0) state.hintTarget = null;
    }
    const dir = input.reticleDirection();
    if (dir.dx !== 0 || dir.dy !== 0) {
      state.reticle.active = true;
      const speed = 340;
      state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x + dir.dx * speed * dt));
      state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y + dir.dy * speed * dt));
    }
  }
  if (state.captionLife > 0) {
    state.captionLife -= dt;
    if (state.captionLife <= 0) state.caption = "";
  }
  state.shake = Math.max(0, state.shake - dt);
  for (const p of particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
  }
  particles = particles.filter((p) => p.age < p.life);
  for (const mark of wrongMarks) mark.life -= dt;
  wrongMarks = wrongMarks.filter((mark) => mark.life > 0);
  for (const popup of popups) { popup.y -= 42 * dt; popup.life -= dt * 0.8; }
  popups = popups.filter((popup) => popup.life > 0);
}

function drawPanels(now) {
  const shakeX = state.shake > 0 ? (Math.random() - 0.5) * 10 * state.shake * 3 : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  drawPanel(ctx, state.scene, state.scene.objects, LEFT_X, PANEL_Y);
  drawPanel(ctx, state.scene, state.altered, RIGHT_X, PANEL_Y);

  // Found rings mirror onto both pictures.
  state.scene.differences.forEach((diff, i) => {
    if (!state.found.has(i)) return;
    drawFoundRing(ctx, LEFT_X + diff.x, PANEL_Y + diff.y, diff.r, now);
    drawFoundRing(ctx, RIGHT_X + diff.x, PANEL_Y + diff.y, diff.r, now);
  });

  // After time up, reveal the ones that got away in blue.
  if (state.screen === "timeup") {
    state.scene.differences.forEach((diff, i) => {
      if (state.found.has(i)) return;
      for (const panelX of [LEFT_X, RIGHT_X]) {
        ctx.save();
        ctx.strokeStyle = "#6fc3ff";
        ctx.lineWidth = 4;
        ctx.setLineDash([9, 7]);
        ctx.beginPath();
        ctx.arc(panelX + diff.x, PANEL_Y + diff.y, diff.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  if (state.hintTarget && state.screen === "playing") {
    drawHintPulse(ctx, LEFT_X + state.hintTarget.x, PANEL_Y + state.hintTarget.y, now);
    drawHintPulse(ctx, RIGHT_X + state.hintTarget.x, PANEL_Y + state.hintTarget.y, now);
  }
  for (const mark of wrongMarks) {
    drawWrongCross(ctx, mark.panelX + mark.x, PANEL_Y + mark.y, mark.life);
  }
  if (state.reticle.active && state.screen === "playing") {
    drawReticle(ctx, LEFT_X + state.reticle.x, PANEL_Y + state.reticle.y, now);
    drawReticle(ctx, RIGHT_X + state.reticle.x, PANEL_Y + state.reticle.y, now);
  }
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function draw(now) {
  drawFrame(ctx);
  drawTopBar(ctx, state);
  drawTimerBar(ctx, state);
  drawPanels(now);
  hintButton = drawBottomBar(ctx, state);
  drawCaption(ctx, state.caption);
  drawPopups(ctx, popups);
  if (state.screen === "levels") levelCards = drawLevelSelect(ctx, SCENES, state.progress);
  else if (state.screen === "paused") drawPause(ctx);
  else if (state.screen === "won") {
    drawSceneWon(ctx, state, state.wonStars || 1, state.sceneIndex >= SCENES.length - 1);
  } else if (state.screen === "timeup") drawTimeUp(ctx, state);
  else if (state.screen === "final") drawFinalTally(ctx, state, state.progress, SCENES);
}

// Deterministic screenshot states (?shot=cover|play|level|end): real game
// states with some differences already ringed and several still hiding, so
// the cover shows the complete game at a glance. Frozen clock, no input.
function applyShotMode(name) {
  if (name === "cover") {
    startScene(0, false);
    [0, 2, 4, 6].forEach((i) => state.found.add(i));
    state.foundCount = 4;
    state.timeLeft = 97;
    state.score = 850; state.sceneScore = 850;
    state.streak = 4; state.bestStreak = 4;
    state.caption = "Found: the snail turned around";
    state.captionLife = 999;
    state.reticle = { x: 356, y: 332, active: true };
    burstParticles(LEFT_X, 150, 466);
    burstParticles(RIGHT_X, 150, 466);
    particles.forEach((p) => { p.age = p.life * 0.35; });
    addPopup(RIGHT_X + 150, PANEL_Y + 466 - 52, "+250");
    popups[0].life = 1.2;
  } else if (name === "play") {
    startScene(3, false);
    [0, 2, 3, 5, 7].forEach((i) => state.found.add(i));
    state.foundCount = 5;
    state.timeLeft = 41;
    state.score = 2340; state.sceneScore = 900;
    state.streak = 3; state.bestStreak = 5;
    state.hintsLeft = 1;
    const target = state.scene.differences[4];
    state.hintTarget = { index: 4, x: target.x + 30, y: target.y + 26, life: 999 };
    state.caption = "the blue ring breathes near something that changed…";
    state.captionLife = 999;
    burstParticles(LEFT_X, 452, 160);
    burstParticles(RIGHT_X, 452, 160);
    particles.forEach((p) => { p.age = p.life * 0.3; });
  } else if (name === "level") {
    startScene(0, false);
    state.progress = [3, 2, 3, 1, 0, 0];
    state.score = 4120;
    state.caption = "";
    state.screen = "levels";
  } else if (name === "end") {
    startScene(5, false);
    state.scene.differences.forEach((_, i) => state.found.add(i));
    state.foundCount = state.total;
    state.timeLeft = 38;
    state.score = 6980; state.sceneScore = 1730;
    state.bestStreak = 8;
    state.progress = [3, 3, 2, 3, 2, 3];
    state.wonStars = 3;
    state.caption = "";
    state.screen = "won";
  }
  state.muted = isMuted();
}

const shot = new URLSearchParams(window.location.search).get("shot");
let frozen = false;
if (shot) {
  applyShotMode(shot);
  frozen = true;
} else {
  startScene(0, false);
  state.screen = "levels";
}

let previous = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - previous) / 1000);
  previous = nowMs;
  if (!frozen) update(dt);
  draw(nowMs / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
