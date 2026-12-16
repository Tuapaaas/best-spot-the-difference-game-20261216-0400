// render.js — every brushstroke of the conservatory: glasshouse backdrop,
// tiled floor, and one painter per object kind. Both panels are painted by
// the same code from (nearly) the same object list, so the pictures match
// exactly except where scenes.js hid a difference.

import { PANEL_W, PANEL_H } from "./scenes.js";

// Deterministic little RNG so backdrop vines and floor speckles are
// identical on both panels and in every screenshot.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function leafShape(ctx, x, y, len, wid, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

// The glasshouse shell: gradient sky, arched window ribs, hanging vines,
// a shelf line and the tiled floor both pictures stand on.
export function drawBackdrop(ctx, scene) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(0.55, scene.sky[1]);
  sky.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Arched glass panes.
  ctx.strokeStyle = scene.glass;
  ctx.lineWidth = 10;
  for (let i = 0; i < 4; i++) {
    const cx = 72 + i * 140;
    ctx.beginPath();
    ctx.moveTo(cx - 58, 430);
    ctx.lineTo(cx - 58, 150);
    ctx.quadraticCurveTo(cx - 58, 46, cx, 40);
    ctx.quadraticCurveTo(cx + 58, 46, cx + 58, 150);
    ctx.lineTo(cx + 58, 430);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(40,30,20,0.28)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 150); ctx.lineTo(PANEL_W, 150);
  ctx.moveTo(0, 300); ctx.lineTo(PANEL_W, 300);
  ctx.stroke();

  // Hanging vines from the dome ribs (seeded: same on both panels).
  const rand = seededRandom(scene.seed);
  ctx.lineWidth = 2.5;
  for (let v = 0; v < 9; v++) {
    const x = 30 + rand() * (PANEL_W - 60);
    const len = 60 + rand() * 130;
    const sway = (rand() - 0.5) * 36;
    ctx.strokeStyle = "rgba(46,94,62,0.75)";
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + sway, len * 0.55, x + sway * 0.4, len);
    ctx.stroke();
    for (let t = 0.18; t < 1; t += 0.16) {
      const lx = x + sway * Math.sin(t * 2.4) * 0.7;
      const ly = len * t;
      leafShape(ctx, lx, ly, 15, 6, (rand() - 0.5) * 2.2 + (t > 0.5 ? 2.6 : -2.6), "rgba(74,140,84,0.9)");
    }
  }

  // Floor: warm tiles with a darker grout grid and a soft front edge.
  ctx.fillStyle = scene.floor;
  ctx.fillRect(0, 428, PANEL_W, PANEL_H - 428);
  ctx.strokeStyle = scene.floorLine;
  ctx.lineWidth = 2;
  for (let x = 0; x <= PANEL_W; x += 56) {
    ctx.beginPath(); ctx.moveTo(x, 428); ctx.lineTo(x - 14, PANEL_H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 452); ctx.lineTo(PANEL_W, 452); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 478); ctx.lineTo(PANEL_W, 478); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.10)";
  ctx.fillRect(0, 428, PANEL_W, 5);

  // Low shelf the bottles and books sit on.
  ctx.fillStyle = "rgba(52,36,24,0.55)";
  ctx.fillRect(24, 372, PANEL_W - 48, 7);
  ctx.fillStyle = "rgba(255,240,210,0.20)";
  ctx.fillRect(24, 372, PANEL_W - 48, 2);
}

function drawGear(ctx, o) {
  const teeth = o.n || 9;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.rotate(((o.rot || 0) * Math.PI) / 180);
  ctx.fillStyle = o.c;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-o.s * 0.13, -o.s * 1.02, o.s * 0.26, o.s * 0.34);
    ctx.restore();
  }
  circle(ctx, 0, 0, o.s * 0.78, o.c);
  circle(ctx, 0, 0, o.s * 0.56, "rgba(0,0,0,0.18)");
  circle(ctx, 0, 0, o.s * 0.48, o.c);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    circle(ctx, Math.cos(a) * o.s * 0.33, Math.sin(a) * o.s * 0.33, o.s * 0.11, "rgba(30,20,12,0.55)");
  }
  circle(ctx, 0, 0, o.s * 0.16, "#3a2a18");
  circle(ctx, -o.s * 0.05, -o.s * 0.05, o.s * 0.06, "#e8c98a");
  ctx.restore();
}

function drawPlant(ctx, o) {
  const rand = seededRandom(o.x * 31 + o.y * 17);
  ctx.strokeStyle = o.c;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + o.s * 0.55);
  ctx.quadraticCurveTo(o.x + 4, o.y, o.x, o.y - o.s * 0.5);
  ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const ly = o.y + o.s * 0.45 - t * o.s * 0.95;
    const side = i % 2 === 0 ? 1 : -1;
    const len = o.s * (0.52 - t * 0.2) * (0.85 + rand() * 0.3);
    leafShape(ctx, o.x, ly, len, len * 0.34, side * (0.85 + rand() * 0.35), i % 3 === 0 ? o.c2 : o.c);
  }
  leafShape(ctx, o.x, o.y - o.s * 0.48, o.s * 0.42, o.s * 0.15, 0.1, o.c2);
}

function drawFlower(ctx, o) {
  ctx.strokeStyle = "#3e7d4e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + o.s * 1.5);
  ctx.quadraticCurveTo(o.x + 5, o.y + o.s * 0.7, o.x, o.y);
  ctx.stroke();
  leafShape(ctx, o.x + 2, o.y + o.s * 0.9, o.s * 0.8, o.s * 0.3, 1.1, "#4c9455");
  const petals = o.n || 6;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ellipse(ctx, o.x + Math.cos(a) * o.s * 0.62, o.y + Math.sin(a) * o.s * 0.62,
      o.s * 0.58, o.s * 0.34, a, o.c);
  }
  circle(ctx, o.x, o.y, o.s * 0.34, "#f7d774");
  circle(ctx, o.x - o.s * 0.1, o.y - o.s * 0.1, o.s * 0.12, "#fff3c4");
}

function drawPot(ctx, o) {
  ctx.fillStyle = o.c;
  ctx.beginPath();
  ctx.moveTo(o.x - o.s * 0.62, o.y - o.s * 0.4);
  ctx.lineTo(o.x + o.s * 0.62, o.y - o.s * 0.4);
  ctx.lineTo(o.x + o.s * 0.44, o.y + o.s * 0.55);
  ctx.lineTo(o.x - o.s * 0.44, o.y + o.s * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(o.x - o.s * 0.72, o.y - o.s * 0.62, o.s * 1.44, o.s * 0.26);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(o.x - o.s * 0.72, o.y - o.s * 0.62, o.s * 1.44, o.s * 0.09);
  ellipse(ctx, o.x, o.y - o.s * 0.6, o.s * 0.6, o.s * 0.12, 0, "#4a3220");
}

function drawBird(ctx, o) {
  const f = o.flip || 1;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(f, 1);
  ellipse(ctx, 0, 0, o.s * 0.85, o.s * 0.58, -0.25, o.c);           // body
  circle(ctx, o.s * 0.62, -o.s * 0.42, o.s * 0.42, o.c);            // head
  ellipse(ctx, -o.s * 0.12, -o.s * 0.08, o.s * 0.52, o.s * 0.3, -0.5, "rgba(0,0,0,0.22)"); // wing
  ctx.fillStyle = o.c;                                              // tail
  ctx.beginPath();
  ctx.moveTo(-o.s * 0.7, o.s * 0.1);
  ctx.lineTo(-o.s * 1.35, o.s * 0.55);
  ctx.lineTo(-o.s * 0.62, o.s * 0.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8a13c";                                        // beak
  ctx.beginPath();
  ctx.moveTo(o.s * 0.98, -o.s * 0.48);
  ctx.lineTo(o.s * 1.38, -o.s * 0.34);
  ctx.lineTo(o.s * 0.96, -o.s * 0.24);
  ctx.closePath(); ctx.fill();
  circle(ctx, o.s * 0.72, -o.s * 0.52, o.s * 0.1, "#1c1c22");       // eye
  circle(ctx, o.s * 0.75, -o.s * 0.56, o.s * 0.04, "#ffffff");
  ctx.strokeStyle = "#5a4632";                                      // legs
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-o.s * 0.1, o.s * 0.52); ctx.lineTo(-o.s * 0.1, o.s * 0.85);
  ctx.moveTo(o.s * 0.25, o.s * 0.5); ctx.lineTo(o.s * 0.25, o.s * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawButterfly(ctx, o) {
  const f = o.flip || 1;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(f, 1);
  ellipse(ctx, -o.s * 0.55, -o.s * 0.35, o.s * 0.62, o.s * 0.42, -0.6, o.c);
  ellipse(ctx, o.s * 0.55, -o.s * 0.35, o.s * 0.62, o.s * 0.42, 0.6, o.c);
  ellipse(ctx, -o.s * 0.45, o.s * 0.4, o.s * 0.48, o.s * 0.34, 0.5, o.c);
  ellipse(ctx, o.s * 0.45, o.s * 0.4, o.s * 0.48, o.s * 0.34, -0.5, o.c);
  circle(ctx, -o.s * 0.6, -o.s * 0.4, o.s * 0.16, "rgba(255,255,255,0.65)");
  circle(ctx, o.s * 0.6, -o.s * 0.4, o.s * 0.16, "rgba(255,255,255,0.65)");
  ellipse(ctx, 0, 0, o.s * 0.16, o.s * 0.62, 0, "#33302e");
  ctx.strokeStyle = "#33302e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -o.s * 0.55); ctx.quadraticCurveTo(-o.s * 0.4, -o.s * 1.05, -o.s * 0.55, -o.s * 1.1);
  ctx.moveTo(0, -o.s * 0.55); ctx.quadraticCurveTo(o.s * 0.4, -o.s * 1.05, o.s * 0.55, -o.s * 1.1);
  ctx.stroke();
  ctx.restore();
}

function drawBottle(ctx, o) {
  ctx.fillStyle = o.c;
  ctx.beginPath();
  ctx.moveTo(o.x - o.s * 0.42, o.y + o.s * 0.8);
  ctx.lineTo(o.x - o.s * 0.42, o.y - o.s * 0.1);
  ctx.quadraticCurveTo(o.x - o.s * 0.42, o.y - o.s * 0.55, o.x - o.s * 0.16, o.y - o.s * 0.72);
  ctx.lineTo(o.x - o.s * 0.16, o.y - o.s * 1.05);
  ctx.lineTo(o.x + o.s * 0.16, o.y - o.s * 1.05);
  ctx.lineTo(o.x + o.s * 0.16, o.y - o.s * 0.72);
  ctx.quadraticCurveTo(o.x + o.s * 0.42, o.y - o.s * 0.55, o.x + o.s * 0.42, o.y - o.s * 0.1);
  ctx.lineTo(o.x + o.s * 0.42, o.y + o.s * 0.8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c9a05e";
  ctx.fillRect(o.x - o.s * 0.18, o.y - o.s * 1.22, o.s * 0.36, o.s * 0.2);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(o.x - o.s * 0.3, o.y - o.s * 0.35, o.s * 0.13, o.s * 0.95);
  ctx.fillStyle = "rgba(250,244,224,0.9)";
  ctx.fillRect(o.x - o.s * 0.3, o.y + o.s * 0.18, o.s * 0.6, o.s * 0.4);
}

function drawMushroom(ctx, o) {
  ctx.fillStyle = "#f0e2cc";
  ctx.beginPath();
  ctx.moveTo(o.x - o.s * 0.3, o.y + o.s * 0.7);
  ctx.quadraticCurveTo(o.x - o.s * 0.34, o.y, o.x, o.y - o.s * 0.05);
  ctx.quadraticCurveTo(o.x + o.s * 0.34, o.y, o.x + o.s * 0.3, o.y + o.s * 0.7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.c;
  ctx.beginPath();
  ctx.arc(o.x, o.y, o.s * 0.95, Math.PI, 0);
  ctx.quadraticCurveTo(o.x, o.y + o.s * 0.28, o.x - o.s * 0.95, o.y);
  ctx.closePath(); ctx.fill();
  circle(ctx, o.x - o.s * 0.42, o.y - o.s * 0.45, o.s * 0.16, "rgba(255,255,255,0.85)");
  circle(ctx, o.x + o.s * 0.3, o.y - o.s * 0.62, o.s * 0.13, "rgba(255,255,255,0.85)");
  circle(ctx, o.x + o.s * 0.55, o.y - o.s * 0.22, o.s * 0.1, "rgba(255,255,255,0.8)");
}

function drawClock(ctx, o) {
  circle(ctx, o.x, o.y, o.s, "#8a5a2e");
  circle(ctx, o.x, o.y, o.s * 0.88, "#b07a3f");
  circle(ctx, o.x, o.y, o.s * 0.78, o.c);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    circle(ctx, o.x + Math.cos(a) * o.s * 0.64, o.y + Math.sin(a) * o.s * 0.64,
      big ? o.s * 0.07 : o.s * 0.04, "#5a4632");
  }
  const hourA = (((o.n % 12) + (o.m || 0) / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (((o.m || 0) % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#33302e";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(3, o.s * 0.09);
  ctx.beginPath();
  ctx.moveTo(o.x, o.y);
  ctx.lineTo(o.x + Math.cos(hourA) * o.s * 0.42, o.y + Math.sin(hourA) * o.s * 0.42);
  ctx.stroke();
  ctx.lineWidth = Math.max(2, o.s * 0.06);
  ctx.beginPath();
  ctx.moveTo(o.x, o.y);
  ctx.lineTo(o.x + Math.cos(minA) * o.s * 0.62, o.y + Math.sin(minA) * o.s * 0.62);
  ctx.stroke();
  circle(ctx, o.x, o.y, o.s * 0.09, "#b5563c");
}

function drawKey(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.rotate(((o.rot || 0) * Math.PI) / 180);
  ctx.strokeStyle = o.c;
  ctx.lineWidth = o.s * 0.18;
  ctx.beginPath();
  ctx.arc(-o.s * 0.55, 0, o.s * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-o.s * 0.15, 0);
  ctx.lineTo(o.s * 0.95, 0);
  ctx.stroke();
  ctx.lineWidth = o.s * 0.15;
  ctx.beginPath();
  ctx.moveTo(o.s * 0.62, 0); ctx.lineTo(o.s * 0.62, o.s * 0.42);
  ctx.moveTo(o.s * 0.95, 0); ctx.lineTo(o.s * 0.95, o.s * 0.55);
  ctx.stroke();
  ctx.restore();
}

function drawSnail(ctx, o) {
  const f = o.flip || 1;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(f, 1);
  ellipse(ctx, o.s * 0.15, o.s * 0.42, o.s * 0.95, o.s * 0.34, 0, "#e8c9a8"); // foot
  circle(ctx, -o.s * 0.25, -o.s * 0.05, o.s * 0.62, o.c);                    // shell
  ctx.strokeStyle = "rgba(90,50,20,0.55)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-o.s * 0.25, -o.s * 0.05, o.s * 0.42, 0.4, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-o.s * 0.25, -o.s * 0.05, o.s * 0.22, 0.4, Math.PI * 2.1);
  ctx.stroke();
  circle(ctx, o.s * 0.85, o.s * 0.12, o.s * 0.3, "#e8c9a8");                 // head
  ctx.strokeStyle = "#c9a878";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(o.s * 0.8, -o.s * 0.1); ctx.lineTo(o.s * 0.68, -o.s * 0.62);
  ctx.moveTo(o.s * 0.98, -o.s * 0.08); ctx.lineTo(o.s * 1.05, -o.s * 0.6);
  ctx.stroke();
  circle(ctx, o.s * 0.68, -o.s * 0.66, o.s * 0.11, "#33302e");
  circle(ctx, o.s * 1.05, -o.s * 0.64, o.s * 0.11, "#33302e");
  ctx.restore();
}

function drawBee(ctx, o) {
  const f = o.flip || 1;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(f, 1);
  ellipse(ctx, -o.s * 0.15, -o.s * 0.62, o.s * 0.5, o.s * 0.3, -0.5, "rgba(230,244,252,0.85)");
  ellipse(ctx, o.s * 0.3, -o.s * 0.66, o.s * 0.44, o.s * 0.26, 0.4, "rgba(230,244,252,0.7)");
  ellipse(ctx, 0, 0, o.s * 0.85, o.s * 0.6, 0, o.c);
  ctx.fillStyle = "#33302e";
  ctx.fillRect(-o.s * 0.42, -o.s * 0.56, o.s * 0.24, o.s * 1.12);
  ctx.fillRect(o.s * 0.08, -o.s * 0.6, o.s * 0.24, o.s * 1.2);
  circle(ctx, o.s * 0.72, -o.s * 0.14, o.s * 0.11, "#1c1c22");
  ctx.restore();
}

function drawWateringCan(ctx, o) {
  const f = o.flip || 1;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(f, 1);
  ctx.fillStyle = o.c;
  ctx.beginPath();                                                            // spout
  ctx.moveTo(o.s * 0.55, o.s * 0.25);
  ctx.lineTo(o.s * 1.35, -o.s * 0.55);
  ctx.lineTo(o.s * 1.5, -o.s * 0.3);
  ctx.lineTo(o.s * 0.7, o.s * 0.55);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, o.s * 1.42, -o.s * 0.42, o.s * 0.22, o.s * 0.3, 0.7, o.c);     // rose head
  ctx.fillRect(-o.s * 0.72, -o.s * 0.42, o.s * 1.44, o.s * 1.05);             // body
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(-o.s * 0.72, -o.s * 0.42, o.s * 1.44, o.s * 0.18);
  ctx.strokeStyle = o.c;                                                      // handle
  ctx.lineWidth = o.s * 0.14;
  ctx.beginPath();
  ctx.arc(-o.s * 0.85, o.s * 0.05, o.s * 0.42, Math.PI * 0.5, Math.PI * 1.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -o.s * 0.42, o.s * 0.5, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

function drawBook(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.rotate(((o.rot || 0) * Math.PI) / 180);
  ctx.fillStyle = o.c;
  ctx.fillRect(-o.s * 0.55, -o.s * 0.8, o.s * 1.1, o.s * 1.6);
  ctx.fillStyle = "#f4ecd8";
  ctx.fillRect(-o.s * 0.42, -o.s * 0.68, o.s * 0.9, o.s * 1.36);
  ctx.fillStyle = o.c;
  ctx.fillRect(-o.s * 0.55, -o.s * 0.8, o.s * 0.22, o.s * 1.6);
  ctx.strokeStyle = "rgba(90,70,50,0.5)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-o.s * 0.2, -o.s * 0.45 + i * o.s * 0.28);
    ctx.lineTo(o.s * 0.36, -o.s * 0.45 + i * o.s * 0.28);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStar(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.fillStyle = o.c;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? o.s : o.s * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  circle(ctx, 0, 0, o.s * 0.2, "rgba(255,255,255,0.8)");
  ctx.restore();
}

function drawTeapot(ctx, o) {
  const f = o.flip || 1;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(f, 1);
  ctx.fillStyle = o.c;
  ctx.beginPath();                                                            // spout
  ctx.moveTo(o.s * 0.7, -o.s * 0.1);
  ctx.quadraticCurveTo(o.s * 1.3, -o.s * 0.55, o.s * 1.45, -o.s * 0.85);
  ctx.lineTo(o.s * 1.15, -o.s * 0.95);
  ctx.quadraticCurveTo(o.s * 0.95, -o.s * 0.5, o.s * 0.55, -o.s * 0.35);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, 0, o.s * 0.15, o.s * 0.95, o.s * 0.72, 0, o.c);               // body
  ellipse(ctx, -o.s * 0.3, -o.s * 0.08, o.s * 0.42, o.s * 0.3, -0.5, "rgba(255,255,255,0.22)");
  ctx.strokeStyle = o.c;                                                      // handle
  ctx.lineWidth = o.s * 0.16;
  ctx.beginPath();
  ctx.arc(-o.s * 1.0, o.s * 0.05, o.s * 0.45, Math.PI * 0.55, Math.PI * 1.6);
  ctx.stroke();
  ellipse(ctx, 0, -o.s * 0.55, o.s * 0.5, o.s * 0.2, 0, o.c);                 // lid
  circle(ctx, 0, -o.s * 0.78, o.s * 0.16, "#33302e");
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(-o.s * 0.6, o.s * 0.78, o.s * 1.2, o.s * 0.12);
  ctx.restore();
}

function drawSprout(ctx, o) {
  ctx.strokeStyle = "#4c9455";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + o.s * 0.7);
  ctx.quadraticCurveTo(o.x + 2, o.y, o.x, o.y - o.s * 0.4);
  ctx.stroke();
  leafShape(ctx, o.x, o.y - o.s * 0.35, o.s * 0.85, o.s * 0.36, -0.8, o.c);
  leafShape(ctx, o.x, o.y - o.s * 0.4, o.s * 0.9, o.s * 0.38, 0.8, o.c);
  ellipse(ctx, o.x, o.y + o.s * 0.72, o.s * 0.55, o.s * 0.16, 0, "rgba(74,50,32,0.8)");
}

const PAINTERS = {
  gear: drawGear, plant: drawPlant, flower: drawFlower, pot: drawPot,
  bird: drawBird, butterfly: drawButterfly, bottle: drawBottle,
  mushroom: drawMushroom, clock: drawClock, key: drawKey, snail: drawSnail,
  bee: drawBee, can: drawWateringCan, book: drawBook, star: drawStar,
  teapot: drawTeapot, sprout: drawSprout,
};

// Paint one whole picture (backdrop + objects) with its top-left at (ox, oy),
// clipped to a rounded panel frame.
export function drawPanel(ctx, scene, objects, ox, oy) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ox, oy, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(ox, oy);
  drawBackdrop(ctx, scene);
  for (const obj of objects) {
    const paint = PAINTERS[obj.k];
    if (paint) paint(ctx, obj);
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "rgba(214,178,94,0.85)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(ox, oy, PANEL_W, PANEL_H, 12);
  ctx.stroke();
  ctx.restore();
}

// A found difference: brass ring with a soft glow, drawn on both panels.
export function drawFoundRing(ctx, x, y, r, pulse) {
  const rr = r + Math.sin(pulse * 4) * 1.6;
  ctx.save();
  ctx.strokeStyle = "rgba(255,214,90,0.35)";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#ffd65a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(120,72,10,0.9)";
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, rr + 3.4, 0, Math.PI * 2); ctx.stroke();
  // Tick badge at the ring's shoulder.
  const bx = x + rr * 0.72, by = y - rr * 0.72;
  circle(ctx, bx, by, 11, "#2e9e5b");
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.stroke();
  ctx.restore();
}

// A wrong click: fading red cross where the player guessed.
export function drawWrongCross(ctx, x, y, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.strokeStyle = "#e04a3a";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  const s = 17;
  ctx.beginPath();
  ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
  ctx.stroke();
  ctx.restore();
}

// Hint: a wide breathing ring around the general area, never the exact spot.
export function drawHintPulse(ctx, x, y, t) {
  const rr = 74 + Math.sin(t * 5) * 10;
  ctx.save();
  ctx.strokeStyle = "rgba(120,220,255,0.9)";
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -t * 40;
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(120,220,255,0.30)";
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// Keyboard reticle: brass corner brackets the player steers with arrows.
export function drawReticle(ctx, x, y, t) {
  const s = 26 + Math.sin(t * 6) * 2;
  const arm = 13;
  ctx.save();
  ctx.strokeStyle = "#ffe9a8";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.beginPath();
    ctx.moveTo(x + sx * s, y + sy * s - sy * arm);
    ctx.lineTo(x + sx * s, y + sy * s);
    ctx.lineTo(x + sx * s - sx * arm, y + sy * s);
    ctx.stroke();
  }
  circle(ctx, x, y, 3, "#ffe9a8");
  ctx.restore();
}
